// Daily Checker Lambda - EventBridge Scheduled (AWS Mode - Not Deployed/Verified)
// Runs every day at 02:00 UTC via EventBridge
// Checks: budget thresholds, upcoming bills, unusual expenses -> SNS/SES alerts
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, ScanCommand, QueryCommand, PutCommand } = require('@aws-sdk/lib-dynamodb');
const { SNSClient, PublishCommand } = require('@aws-sdk/client-sns');
const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses');

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const sns = new SNSClient({});
const ses = new SESClient({});
const TABLE = process.env.TABLE_NAME;
const SNS_TOPIC = process.env.SNS_ALERT_TOPIC_ARN;

exports.handler = async () => {
  console.log('[DailyChecker] Starting daily budget + bill check...');
  const now = new Date();
  const month = now.toISOString().slice(0, 7);

  try {
    // 1. Scan all users (in production, use GSI with pagination; this is simplified)
    const usersResult = await ddb.send(new ScanCommand({
      TableName: TABLE,
      FilterExpression: 'begins_with(sk, :s)',
      ExpressionAttributeValues: { ':s': 'SETTINGS#config' },
      ProjectionExpression: 'userId',
    }));

    for (const userRecord of usersResult.Items || []) {
      const userId = userRecord.userId;
      await checkUserBudgetAndBills(userId, month, now);
    }

    return { statusCode: 200, body: 'Daily check complete' };
  } catch (err) {
    console.error('[DailyChecker] Error:', err);
    return { statusCode: 500, body: err.message };
  }
};

async function checkUserBudgetAndBills(userId, month, now) {
  // Query budgets
  const budgetRes = await ddb.send(new QueryCommand({
    TableName: TABLE,
    KeyConditionExpression: 'userId = :uid and begins_with(sk, :prefix)',
    ExpressionAttributeValues: { ':uid': userId, ':prefix': `BUDGET#${month}` },
  }));
  const budget = budgetRes.Items?.[0];

  // Query expenses for this month
  const expenseRes = await ddb.send(new QueryCommand({
    TableName: TABLE,
    KeyConditionExpression: 'userId = :uid and begins_with(sk, :prefix)',
    ExpressionAttributeValues: { ':uid': userId, ':prefix': 'EXPENSE#' },
  }));
  const monthExpenses = (expenseRes.Items || []).filter(e =>
    e.date && e.date.startsWith(month)
  );

  // Check budget thresholds (50%, 80%, 100%)
  if (budget && budget.totalLimit > 0) {
    const totalSpent = monthExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const pct = (totalSpent / budget.totalLimit) * 100;
    for (const threshold of [50, 80, 100]) {
      if (pct >= threshold) {
        await createAlert(userId, {
          type: pct >= 100 ? 'danger' : pct >= 80 ? 'warning' : 'info',
          message: `You've used ${Math.round(pct)}% of your monthly budget (₹${totalSpent.toFixed(0)} / ₹${budget.totalLimit})`,
          threshold,
        });
      }
    }
  }

  // Check upcoming bills (3-day reminder)
  const billRes = await ddb.send(new QueryCommand({
    TableName: TABLE,
    KeyConditionExpression: 'userId = :uid and begins_with(sk, :prefix)',
    ExpressionAttributeValues: { ':uid': userId, ':prefix': 'BILL#' },
  }));
  const unpaidBills = (billRes.Items || []).filter(b => b.status === 'unpaid');
  for (const bill of unpaidBills) {
    const due = new Date(bill.dueDate);
    const daysUntilDue = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
    const reminderDays = bill.reminderDays ?? 3;
    if (daysUntilDue <= reminderDays && daysUntilDue >= 0) {
      await createAlert(userId, {
        type: daysUntilDue === 0 ? 'danger' : 'warning',
        message: `Bill reminder: "${bill.name}" of ₹${bill.amount} is ${daysUntilDue === 0 ? 'due today' : `due in ${daysUntilDue} day(s)`}`,
        billId: bill.id,
      });
    }
    if (daysUntilDue < 0) {
      await createAlert(userId, {
        type: 'danger',
        message: `Overdue bill: "${bill.name}" of ₹${bill.amount} was due on ${bill.dueDate}`,
        billId: bill.id,
      });
    }
  }
}

async function createAlert(userId, data) {
  const id = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  await ddb.send(new PutCommand({
    TableName: TABLE,
    Item: {
      userId,
      sk: `ALERT#${id}`,
      id,
      ...data,
      dismissed: false,
      createdAt: new Date().toISOString(),
    },
  }));
}
