// Alerts Lambda Handler (AWS Mode - Not Deployed/Verified)
const { docClient, TABLE_NAME, getUserId, QueryCommand, PutCommand, UpdateCommand } = require('../common/dynamo');
const { createResponse } = require('../common/response');

exports.handler = async (event) => {
  try {
    const userId = getUserId(event);
    const method = event.httpMethod;

    if (method === 'GET') {
      const result = await docClient.send(new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: 'userId = :uid and begins_with(sk, :prefix)',
        ExpressionAttributeValues: { ':uid': userId, ':prefix': 'ALERT#' },
      }));
      return createResponse(200, { success: true, data: result.Items || [] });
    }

    if (method === 'PATCH') {
      const id = event.pathParameters?.id;
      await docClient.send(new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { userId, sk: `ALERT#${id}` },
        UpdateExpression: 'SET #dismissed = :true, dismissedAt = :now',
        ExpressionAttributeNames: { '#dismissed': 'dismissed' },
        ExpressionAttributeValues: { ':true': true, ':now': new Date().toISOString() },
      }));
      return createResponse(200, { success: true });
    }

    return createResponse(405, { error: 'Method not allowed' });
  } catch (err) {
    return createResponse(500, { error: err.message });
  }
};
