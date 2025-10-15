const sendResponse = (res, status, success, data = null, message = null) => {
    return res.status(status).json({ success, data, message });
};
export default sendResponse;