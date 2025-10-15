import express from 'express';
import { addContact, editContact, getContact } from '../../controllers/contact/contact.controller.js';
import { contactUsValidator } from '../../middleware/validators/contactUsValidator.js';

const contactRouter= express.Router();

contactRouter.post('/add-contact',contactUsValidator,addContact);
contactRouter.post('/edit-contact',editContact);
contactRouter.get('/get-contact/:contactId',getContact)

export default contactRouter;