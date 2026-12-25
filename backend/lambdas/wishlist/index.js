// Wishlist Lambda Handler (AWS Mode - Not Deployed/Verified)
// BUILD 4 - Work-Hours & Wishlist with Cooldowns
const { docClient, TABLE_NAME, getUserId, QueryCommand, PutCommand, DeleteCommand } = require('../common/dynamo');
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
          ':prefix': 'WISH#',
        },
      }));
      return createResponse(200, { success: true, data: result.Items || [] });
    }

    if (method === 'POST') {
      const data = JSON.parse(event.body || '{}');
      const id = data.id || `wish_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const item = {
        userId,
        sk: `WISH#${id}`,
        id,
        name: data.name,
        amount: Number(data.amount),
        category: data.category || 'Shopping',
        cooldownDurationHours: Number(data.cooldownDurationHours || 48),
        cooldownExpiresAt: data.cooldownExpiresAt || (Date.now() + (data.cooldownDurationHours || 48) * 3600 * 1000),
        status: data.status || 'waiting', // waiting, bought, removed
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
        sk: `WISH#${id}`,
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
        Key: { userId, sk: `WISH#${id}` },
      }));
      return createResponse(200, { success: true, message: 'Deleted' });
    }

    return createResponse(405, { error: 'Method not allowed' });
  } catch (err) {
    return createResponse(500, { error: err.message });
  }
};
