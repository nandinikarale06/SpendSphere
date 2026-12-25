// Settings Lambda Handler (AWS Mode - Not Deployed/Verified)
const { docClient, TABLE_NAME, getUserId, QueryCommand, PutCommand } = require('../common/dynamo');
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
          ':prefix': 'SETTINGS#config',
        },
      }));
      return createResponse(200, { success: true, data: result.Items?.[0] || null });
    }

    if (method === 'POST') {
      const data = JSON.parse(event.body || '{}');
      const item = {
        userId,
        sk: 'SETTINGS#config',
        monthlyIncome: Number(data.monthlyIncome || 0),
        hourlyWage: Number(data.hourlyWage || 0),
        savingsReserve: Number(data.savingsReserve || 0),
        currency: data.currency || 'INR',
        theme: data.theme || 'dark',
        monthStartDate: Number(data.monthStartDate || 1),
        notificationPreferences: data.notificationPreferences || { inApp: true, email: false },
        customCategories: data.customCategories || [],
        updatedAt: new Date().toISOString(),
      };
      await docClient.send(new PutCommand({
        TableName: TABLE_NAME,
        Item: item,
      }));
      return createResponse(200, { success: true, data: item });
    }

    return createResponse(405, { error: 'Method not allowed' });
  } catch (err) {
    return createResponse(500, { error: err.message });
  }
};
