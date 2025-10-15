import dns from "dns";
import jwt from "jsonwebtoken";

//TOKEN HELPERS 
export const createAccessToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" }); // 2 min
};

// generate referral token
export const generateReferralCode = async () => {
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code;
  let exists;

  do {
    code = Array.from({ length: 8 }, () =>
      characters.charAt(Math.floor(Math.random() * characters.length))
    ).join("");
    exists = await userModel.findOne({ referralCode: code });
    if(exists){
      res.status(500).json({success:false,message:"The referalcode must be unique"})
    }
  } while (exists);

  return code;
};


//  validate email domain
 export async function validateEmailDomain(email) {
  const domain = email.split("@")[1];
  if (!domain) return false;
  try {
    const addresses = await dns.promises.resolveMx(domain);
    return addresses && addresses.length > 0;
  } catch {
    return false;
  }
}