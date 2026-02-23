const express = require("express");
const router = express.Router();

router.get("/homepage", (req, res) => {
    res.render("homepage/homepage.ejs");
});

module.exports = router;
