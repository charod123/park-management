const methods = {
    returnForNoPermisssion(res, message = 'No Permisssion') {
        const response = {
            data: []
        };
        return res.status(403).json({
            status: 'fail',
            code: '40301',
            message: message,
            response
        });
    },
    returnForBadRequest(res, message = 'Bad Request') {
        const response = {
            data: []
        };
        return res.status(400).json({
            status: 'fail',
            code: '40001',
            message: message,
            response
        });
    },
    returnSuccessRequest(res, data, message = 'success') {
        const response = {
            data: data
        };
        return res.status(200).json({
            status: 'success',
            code: '20001',
            message: message,
            response
        });
    },
    returnForCreateSuccess(res, data, message = 'manage data success') {
        const response = {
            data: data
        };
        return res.status(201).json({
            status: 'success',
            code: '20101',
            message: message,
            response
        });
    },
    returnForSuccessNoContent(res, message = 'no content returned') {
        const response = {
            data: []
        };
        return res.status(204).json({
            status: 'success',
            code: '20401',
            message: message,
            response
        });
    },
    returnForFailServerIsNotWhatHappened(res, message = 'Not Implemented.') {
        const response = {
            data: []
        };
        return res.status(501).json({
            status: 'error',
            code: '50101',
            message: message,
            response
        });
    },
    returnForFailServerError(res, message = 'Internal Server Error.') {
        const response = {
            data: []
        };
        return res.status(500).json({
            status: 'error',
            code: '50000',
            message: message,
            response
        });
    },
    returnForVerifyTokenError(res, message = 'Unauthorized: verify Error.') {
        const response = {
            data: []
        };
        return res.status(401).json({
            status: 'error',
            code: '40001',
            message: message,
            response
        });
    }
};

module.exports = {
    ...methods
};
