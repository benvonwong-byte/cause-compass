-- CreateTable
CREATE TABLE "Volunteer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT,
    "name" TEXT NOT NULL,
    "archetypeId" INTEGER,
    "referralCode" TEXT NOT NULL,
    "cardUrl" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "onboardingCompletedAt" DATETIME,
    CONSTRAINT "Volunteer_archetypeId_fkey" FOREIGN KEY ("archetypeId") REFERENCES "Archetype" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VolunteerProfile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "volunteerId" TEXT NOT NULL,
    "lat" REAL,
    "lng" REAL,
    "radiusKm" INTEGER,
    "city" TEXT,
    "neighborhood" TEXT,
    "transportModes" TEXT NOT NULL DEFAULT '[]',
    "commitmentType" TEXT,
    "freqHrsMonth" INTEGER,
    "effortLevel" INTEGER,
    "accountabilityType" TEXT,
    "socialScore" INTEGER,
    "availDays" TEXT NOT NULL DEFAULT '[]',
    "availTimes" TEXT NOT NULL DEFAULT '[]',
    "hrsWeek" INTEGER,
    "scheduleFlex" TEXT,
    "causeAreas" TEXT NOT NULL DEFAULT '[]',
    "causeVector" TEXT NOT NULL DEFAULT '[]',
    "impactStyle" TEXT,
    "worldviewSummary" TEXT,
    "worldviewVec" TEXT NOT NULL DEFAULT '[]',
    "skills" TEXT NOT NULL DEFAULT '[]',
    "enjoymentType" TEXT,
    "storyText" TEXT,
    "storyEmbedding" TEXT,
    "interviewTranscript" TEXT,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "VolunteerProfile_volunteerId_fkey" FOREIGN KEY ("volunteerId") REFERENCES "Volunteer" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Archetype" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "cardTemplate" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Connection" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "volunteerAId" TEXT NOT NULL,
    "volunteerBId" TEXT NOT NULL,
    "compositeScore" REAL,
    "causeScore" REAL,
    "worldviewScore" REAL,
    "commitmentScore" REAL,
    "geoScore" REAL,
    "storyScore" REAL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Connection_volunteerAId_fkey" FOREIGN KEY ("volunteerAId") REFERENCES "Volunteer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Connection_volunteerBId_fkey" FOREIGN KEY ("volunteerBId") REFERENCES "Volunteer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Message" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "connectionId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Message_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "Connection" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Message_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "Volunteer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Referral" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "referrerId" TEXT NOT NULL,
    "referredEmail" TEXT,
    "referredId" TEXT,
    "converted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Referral_referrerId_fkey" FOREIGN KEY ("referrerId") REFERENCES "Volunteer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Referral_referredId_fkey" FOREIGN KEY ("referredId") REFERENCES "Volunteer" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Volunteer_email_key" ON "Volunteer"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Volunteer_referralCode_key" ON "Volunteer"("referralCode");

-- CreateIndex
CREATE UNIQUE INDEX "VolunteerProfile_volunteerId_key" ON "VolunteerProfile"("volunteerId");

-- CreateIndex
CREATE UNIQUE INDEX "Archetype_name_key" ON "Archetype"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Connection_volunteerAId_volunteerBId_key" ON "Connection"("volunteerAId", "volunteerBId");

-- CreateIndex
CREATE UNIQUE INDEX "Referral_referredId_key" ON "Referral"("referredId");
