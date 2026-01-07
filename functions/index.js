const functions = require("firebase-functions");
const admin = require("firebase-admin");
admin.initializeApp();

/**
 * Sets custom user claims (roles) on a user account.
 *
 * To make an Alif Admin:
 * .../setRole?email=admin@alifedu.org&role=alif
 *
 * To make a School Admin (NEW WAY):
 * .../setRole?email=school@example.com&role=school&schoolName=Example%20School
 */
exports.setRole = functions.https.onRequest(async (req, res) => {
  const email = req.query.email;
  const role = req.query.role;
  const schoolName = req.query.schoolName; // New parameter

  if (!email || !role) {
    return res.status(400).send(
        "Please provide an 'email' and a 'role' query parameter.",
    );
  }

  try {
    const user = await admin.auth().getUserByEmail(email);
    let claims = {};

    if (role === "alif") {
      claims = {alifAdmin: true};
    } else if (role === "school") {
      if (!schoolName) {
        return res.status(400).send(
            "Please provide a 'schoolName' for school admins.",
        );
      }
      claims = {schoolAdmin: true, schoolName: schoolName};
    } else {
      return res.status(400).send("Invalid role. Use 'alif' or 'school'.");
    }

    await admin.auth().setCustomUserClaims(user.uid, claims);
    return res.status(200).send(`Success! ${email} has been configured.`);
  } catch (error) {
    functions.logger.error("Error setting custom claims:", error);
    return res.status(500).send("An error occurred.");
  }
});
