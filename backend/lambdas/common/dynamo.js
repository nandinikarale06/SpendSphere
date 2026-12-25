// DynamoDB Helper for SpendSphere AWS Mode
// STATUS: NOT DEPLOYED / VERIFIED (SAM ready)
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const {
  DynamoDBDocumentClient,
  QueryCommand,
  PutCommand,
  DeleteCommand,
  UpdateCommand,
} = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.TABLE_NAME || 'spendsphere-data';

/**
 * Extracts authenticated userId from API Gateway Cognito Authorizer
 * Enforces per-user security boundary (User Isolation)
 */
function getUserId(event) {
  const claims = event.requestContext?.authorizer?.claims;
  if (!claims || !claims.sub) {
    throw new Error('Unauthorized: Missing or invalid JWT user claims');
  }
  return claims.sub;
}

module.exports = {
  docClient,
  TABLE_NAME,
  getUserId,
  QueryCommand,
  PutCommand,
  DeleteCommand,
  UpdateCommand,
};
