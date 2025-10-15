import RoleModel from "../../models/admin/role.model.js";

// Add a new role
const addRole = async (req, res) => {
  try {
    const { role, description } = req?.body  || {};

    if (!role || !description) {
      return res.status(400).json({ success: false, message: "Missing data" });
    }
    const roleData = new RoleModel({ role, description });
    await roleData.save();
    res.status(201).json({ success: true, message: "New role added",roleData });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

const getRole = async (req, res) => {
  try {
    const userId = req?.user?.id;
    if (!userId) {
      res.status(401).json({ success: false, message: "Missing Data" });
    }
    const roles = await RoleModel.find();
    if (!roles) {
      res.status(401).json({ success: false, message: "Roles are not found" });
    }
    res.status(200).json({ success: true, message: "Roles" ,roles});
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export { addRole, getRole };
