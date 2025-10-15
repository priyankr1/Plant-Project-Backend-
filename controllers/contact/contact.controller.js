import contactModel from "../../models/contact/contact.model.js";

// controller to add the contact
const addContact = async (req, res) => {
  try {
    const userId = req?.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized: User ID missing" });
    }

    const { address, phoneNumber, alternateNumber, email, supportEmail } = req?.body  || {};

    if (!address || !phoneNumber || !alternateNumber || !email || !supportEmail) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const contactData = new contactModel({
      address,
      phoneNumber,
      alternateNumber, 
      email,
      supportEmail,
      createdBy: userId,
    });

    const contact = await contactData.save();

    return res.status(201).json({
      success: true,
      message: "Contact has been created",
      contact,
    });
  } catch (error) {
    console.error("AddContact Error:", error.message);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// Controller to edit the contact
const editContact = async (req, res) => {
  try {
    const userId = req?.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized: User ID missing" });
    }

    const { address, phoneNumber, alternateNumber, email, supportEmail, contactId } = req.body;

    if (!address || !phoneNumber || !alternateNumber || !email || !supportEmail || !contactId) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const updatedData = {
      address,
      phoneNumber,
      alternateNumber,
      email,
      supportEmail,
      updatedBy: userId,
    };

    const updatedContact = await contactModel.findByIdAndUpdate(
      contactId,
      updatedData,
      { new: true } 
    );

    if (!updatedContact) {
      return res.status(401).json({ success: false, message: "Contact not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Contact updated successfully",
      contact: updatedContact,
    });
  } catch (error) {
    console.error("EditContact Error:", error.message);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};


// Controller to get the contact
const getContact = async (req, res) => {
  try {
    const { contactId } = req?.params;
    if (!contactId) {
      return res.status(400).json({ success: false, message: "ContactId is required" });
    }

    const contactData = await contactModel.findById(contactId);

    if (!contactData) {
      return res.status(401).json({ success: false, message: "Contact not found" });
    }
    return res.status(200).json({ success: true, contact: contactData });

  } catch (error) {
    console.error("GetContact Error:", error.message);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export { addContact, editContact, getContact };
