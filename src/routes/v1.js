const express = require("express");
const { PrismaClient } = require("@prisma/client");

const router = express.Router();
const prisma = new PrismaClient();

// GET all states
router.get("/states", async (req, res) => {
  try {
    const states = await prisma.state.findMany({
      orderBy: { name: "asc" },
    });
    res.json({ success: true, count: states.length, data: states });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch states." });
  }
});

// GET districts by state ID
router.get("/states/:stateId/districts", async (req, res) => {
  try {
    const districts = await prisma.district.findMany({
      where: { stateId: parseInt(req.params.stateId) },
      orderBy: { name: "asc" },
    });
    res.json({ success: true, count: districts.length, data: districts });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch districts." });
  }
});

// GET sub-districts by district ID
router.get("/districts/:districtId/subdistricts", async (req, res) => {
  try {
    const subDistricts = await prisma.subDistrict.findMany({
      where: { districtId: parseInt(req.params.districtId) },
      orderBy: { name: "asc" },
    });
    res.json({ success: true, count: subDistricts.length, data: subDistricts });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch sub-districts." });
  }
});

// GET villages by sub-district ID
router.get("/subdistricts/:subDistrictId/villages", async (req, res) => {
  try {
    const villages = await prisma.village.findMany({
      where: { subDistrictId: parseInt(req.params.subDistrictId) },
      orderBy: { name: "asc" },
    });
    res.json({ success: true, count: villages.length, data: villages });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch villages." });
  }
});

// SEARCH villages by name
router.get("/search", async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 2) {
      return res
        .status(400)
        .json({ error: "Search query must be at least 2 characters." });
    }

    const villages = await prisma.village.findMany({
      where: {
        name: { contains: q, mode: "insensitive" },
      },
      include: {
        subDistrict: {
          include: {
            district: {
              include: { state: true },
            },
          },
        },
      },
      take: 20,
    });

    // Format response nicely
    const results = villages.map((v) => ({
      village: v.name,
      villageCode: v.code,
      subDistrict: v.subDistrict.name,
      district: v.subDistrict.district.name,
      state: v.subDistrict.district.state.name,
      fullAddress: `${v.name}, ${v.subDistrict.name}, ${v.subDistrict.district.name}, ${v.subDistrict.district.state.name}`,
    }));

    res.json({ success: true, count: results.length, data: results });
  } catch (err) {
    res.status(500).json({ error: "Search failed.", details: err.message });
  }
});

module.exports = router;
