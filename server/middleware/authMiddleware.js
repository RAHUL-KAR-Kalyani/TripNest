const jwt = require('jsonwebtoken');
/** @type {import('mongoose').Model<any>} */
const userModel = require('../models/userModel');

const isAuth = async (req, res, next) => {
	try {
		const token = req.cookies.token;

		if (!token) {
			return res.status(401).json({
				message: 'Authentication required. Please login',
				success: false
			});
		}

		const decode = jwt.verify(token, process.env.SECRET_KEY);

		if (!decode) {
			return res.status(401).json({
				message: 'Invalid token. Please login again',
				success: false
			});
		}

		const user = await userModel.findById(decode.userId);

		if (!user) {
			return res.status(401).json({
				message: 'User not found. Please login again',
				success: false
			});
		}

		req.user = user;
		next();

	} catch (error) {
		console.error(error);
		return res.status(500).json({
			message: 'Server error',
			success: false
		});
	}
};

module.exports = isAuth;