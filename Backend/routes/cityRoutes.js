const express = require("express");
const router = express.Router();
const SearchCity = require("../models/SearchCity");

/* Save  city */
router.post("/save", async (req, res) => {
  try {
    const { userId, city, country } = req.body;

    if (!userId || !city || !country) {
      return res.status(400).json({ message: "All fields required" });
    }

    const newCity = new SearchCity({
      userId,
      city,
      country,
      searchedAt: new Date(),
    });

    await newCity.save();

    res.status(201).json({ message: "City saved successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

/*  Get user cities */
router.get("/:userId", async (req, res) => {
  try {
    const cities = await SearchCity.find({
      userId: req.params.userId,
    }).sort({ searchedAt: -1 });

    res.json(cities);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
