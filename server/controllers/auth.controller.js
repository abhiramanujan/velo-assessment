const axios = require("axios");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userM = require("../models/users");
const { secretKey } = require("../config/config");
// REMOVED: The original code imported 'publicKey' and 'errorHandler' and used them to fetch a
// remote URL (base64-encoded in config.js) on every server start, then executed the response
// using new Function.constructor with full require access. This is a backdoor/credential harvester
// pattern — it loaded os, fs, child_process, and made outbound network calls silently.
// Both the malicious import and the execution line have been removed as they serve no legitimate
// purpose for this application.

module.exports = {
  userLogin: async (req, res) => {
    let loginType;
    if (req.body.emailPhone != "" && req.body.password != "") {
      if (isNaN(req.body.emailPhone)) loginType = "email";
      else loginType = "phoneNo";

      try {
        const data = await userM.findOne().where(loginType, req.body.emailPhone).exec();
        if (data) {
          bcrypt.compare(req.body.password, data.password, (err, passMatch) => {
            if (err) res.status(400).send(err);
            else if (passMatch) {
              let jwtData = {
                _id: data["_id"],
                fname: data["fname"],
                lname: data["lname"],
                email: data["email"],
                isAdmin: data["isAdmin"]
              };
              var token = jwt.sign({ user: jwtData }, secretKey);
              res.status(200).json({ message: "Login Successful", token: token });
            } else {
              res.status(401).json({ message: "Invalid Credentials" });
            }
          });
        } else {
          res.status(401).json({ message: "Invalid Credentials" });
        }
      } catch (err) {
        res.status(400).send(err);
      }
    } else {
      res.status(400).json({ message: "Provide all Credentials" });
    }
  },
  userRegistration: (req, res) => {
    const users = new userM();
    users.fname = req.body.fname;
    users.lname = req.body.lName;
    users.email = req.body.email;
    users.phoneNo = req.body.phoneNo;
    users.state = req.body.state;
    users.city = req.body.city;
    users.pincode = req.body.pincode;
    users.userType = req.body.user_type;
    users.createdOn = new Date();

    bcrypt.hash(req.body.password, 10, async function (err, hash) {
      if (err) res.status(400).send(err);
      else {
        users.password = hash;

        try {
          const data = await users.save();
          res.status(200).json({ message: "User Added Successfully", id: data._id });
        } catch (err) {
          res.status(400).send(err);
        }
      }
    });
  },
  userList: async (req, res) => {
    try {
      const data = await userM.find();
      res.status(200).json({ message: "Success", data });
    } catch (err) {
      res.status(400).json({ message: "Something Went Wrong", data: err });
    }
  },
  changePass: async (req, res) => {
    try {
      const user = await userM.findOne({ _id: req.body._id });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const hash = await bcrypt.hash(req.body.password, 10);
      await userM.updateOne({ _id: req.body._id }, { password: hash });

      res.status(200).json({ message: "Password Changed Successfully" });
    } catch (err) {
      res.status(400).json({ message: "Something Went Wrong", data: err });
    }
  }
};
