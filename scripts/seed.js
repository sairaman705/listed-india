const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("Starting seed...");

  // Create India
  const india = await prisma.country.upsert({
    where: { code: "IN" },
    update: {},
    create: { name: "India", code: "IN" },
  });
  console.log("Country created: India");

  // Create Maharashtra
  const maharashtra = await prisma.state.upsert({
    where: { code: "27" },
    update: {},
    create: { code: "27", name: "Maharashtra", countryId: india.id },
  });
  console.log("State created: Maharashtra");

  // Create Gujarat
  const gujarat = await prisma.state.upsert({
    where: { code: "24" },
    update: {},
    create: { code: "24", name: "Gujarat", countryId: india.id },
  });
  console.log("✅ State created: Gujarat");

  // Create Nandurbar district
  const nandurbar = await prisma.district.create({
    data: { code: "497", name: "Nandurbar", stateId: maharashtra.id },
  });
  console.log("✅ District created: Nandurbar");

  // Create Pune district
  const pune = await prisma.district.create({
    data: { code: "498", name: "Pune", stateId: maharashtra.id },
  });
  console.log("✅ District created: Pune");

  // Create Akkalkuwa sub-district
  const akkalkuwa = await prisma.subDistrict.create({
    data: { code: "03950", name: "Akkalkuwa", districtId: nandurbar.id },
  });
  console.log("✅ SubDistrict created: Akkalkuwa");

  // Create Haveli sub-district
  const haveli = await prisma.subDistrict.create({
    data: { code: "03951", name: "Haveli", districtId: pune.id },
  });
  console.log("✅ SubDistrict created: Haveli");

  // Create villages in Akkalkuwa
  const akkalkuwaVillages = [
    { code: "525002", name: "Manibeli" },
    { code: "525003", name: "Dhankhedi" },
    { code: "525004", name: "Chimalkhadi" },
    { code: "525005", name: "Sinduri" },
    { code: "525006", name: "Kakrana" },
  ];

  for (const village of akkalkuwaVillages) {
    await prisma.village.create({
      data: { ...village, subDistrictId: akkalkuwa.id },
    });
  }
  console.log("✅ Villages created in Akkalkuwa");

  // Create villages in Haveli
  const haveliVillages = [
    { code: "525010", name: "Wadgaon" },
    { code: "525011", name: "Kharadi" },
    { code: "525012", name: "Manjri" },
  ];

  for (const village of haveliVillages) {
    await prisma.village.create({
      data: { ...village, subDistrictId: haveli.id },
    });
  }
  console.log("✅ Villages created in Haveli");

  console.log("🎉 Seed complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
