// Health Score Snapshot Handler (AWS Mode - Not Deployed/Verified)
// BUILD 3 - Financial Health Score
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
          ':prefix': 'SCORE#',
        },
      }));
      return createResponse(200, { success: true, data: result.Items || [] });
    }

    if (method === 'POST') {
      const data = JSON.parse(event.body || '{}');
      const month = data.month || new Date().toISOString().slice(0, 7);
      const item = {
        userId,
        sk: `SCORE#${month}`,
        month,
        score: Number(data.score),
        factors: data.factors,
        calculatedAt: new Date().toISOString(),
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
