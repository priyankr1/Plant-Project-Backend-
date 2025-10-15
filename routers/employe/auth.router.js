import express from 'express'
import { employeLogin, employeRegistration, logoutEmploye, refreshAccessToken } from '../../controllers/employe/auth.controller.js';
import { handleValidation, validateEmployee } from '../../middleware/validators/employeValidator.js';

const employeRouter = express.Router();

employeRouter.post('/register',validateEmployee,handleValidation,employeRegistration);
employeRouter.post('/login',employeLogin);
employeRouter.post('/logout',logoutEmploye);
employeRouter.post('/refresh',refreshAccessToken);


export default employeRouter;