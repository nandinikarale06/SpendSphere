// Expenses Lambda Handler (AWS Mode - Not Deployed/Verified)
const { docClient, TABLE_NAME, getUserId, QueryCommand, PutCommand, DeleteCommand, UpdateCommand } = require('../common/dynamo');
const { createResponse } = require('../common/response');

exports.handler = async (event) => {
  try {
    const userId = getUserId(event);
    const method = event.httpMethod;

    if (method === 'GET') {
      const result = await docClient.send(new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: 'userId = :uid and begins_with(sk, :prefix)',
        ExpressionAttributeValues: {
          ':uid': userId,
          ':prefix': 'EXPENSE#',
        },
      }));
      return createResponse(200, { success: true, data: result.Items || [] });
    }

    if (method === 'POST') {
      const data = JSON.parse(event.body || '{}');
      const id = data.id || `exp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const item = {
        userId,
        sk: `EXPENSE#${id}`,
        id,
        amount: Number(data.amount),
        category: data.category,
        date: data.date || new Date().toISOString(),
        paymentMethod: data.paymentMethod || 'UPI',
        notes: data.notes || '',
        tags: data.tags || [],
        receiptUrl: data.receiptUrl || null,
        isRecurring: Boolean(data.isRecurring),
        recurringFrequency: data.recurringFrequency || null,
        billId: data.billId || null,
        createdAt: new Date().toISOString(),
      };

      await docClient.send(new PutCommand({
        TableName: TABLE_NAME,
        Item: item,
      }));
      return createResponse(201, { success: true, data: item });
    }

    if (method === 'PUT') {
      const id = event.pathParameters?.id;
      const data = JSON.parse(event.body || '{}');
      const item = {
        userId,
        sk: `EXPENSE#${id}`,
        ...data,
        id,
        updatedAt: new Date().toISOString(),
      };
      await docClient.send(new PutCommand({
        TableName: TABLE_NAME,
        Item: item,
      }));
      return createResponse(200, { success: true, data: item });
    }

    if (method === 'DELETE') {
      const id = event.pathParameters?.id;
      await docClient.send(new DeleteCommand({
        TableName: TABLE_NAME,
        Key: { userId, sk: `EXPENSE#${id}` },
      }));
      return createResponse(200, { success: true, message: 'Deleted' });
    }

    return createResponse(405, { error: 'Method not allowed' });
  } catch (err) {
    return createResponse(err.message === 'Unauthorized' ? 401 : 500, { error: err.message });
  }
};
