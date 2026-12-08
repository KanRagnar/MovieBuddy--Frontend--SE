import axiosClient from './axiosClient.js';

/**
 * Fetches all chat messages sent or received by a user.
 * @param {string} username
 */
export const fetchUserTexts = async (username) => {
  return await axiosClient.get(`/user/${encodeURIComponent(username)}/text`);
};

/**
 * @param {string} receiver
 * @param {string} script
 */
export const sendUserText = async (receiver, script) => {
  return await axiosClient.post('/text', {
    receiver,
    script
  });
};

/**
 * Deletes a message by ID.
 * @param {number|string} textId
 */
export const deleteTextMessage = async (textId) => {
  return await axiosClient.delete(`/text/${textId}`);
};
