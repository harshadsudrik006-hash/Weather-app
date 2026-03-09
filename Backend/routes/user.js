const express = require("express");
const User = require("../models/user");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

/* =========================
  Add Favorite City */

router.post("/favorites", auth, async (req, res) => {
  const { city } = req.body;

  if (!city) {
    return res.status(400).json({ message: "City is required" });
  }

  try {
    const user = await User.findById(req.user.id);

    if (!user.favorites.includes(city)) {
      user.favorites.push(city);
      await user.save();
    }

    res.json({
      message: "City added to favorites",
      favorites: user.favorites
    });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   Get Favorites
*/
router.get("/favorites", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json(user.favorites);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});

/* =========================
   Remove Favorite
========================= */
router.delete("/favorites/:city", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    user.favorites = user.favorites.filter(
      (fav) => fav !== req.params.city
    );

    await user.save();

    res.json({
      message: "City removed",
      favorites: user.favorites
    });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
