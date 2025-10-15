import express from 'express';
import { roleValidator } from '../../middleware/validators/roleValidator.js';
import { addRole, getRole } from '../../controllers/admin/role.controller.js';

const roleRouter= express.Router();

roleRouter.post('/add-role',roleValidator,addRole)
roleRouter.get('/get-roles',getRole)

export default roleRouter;