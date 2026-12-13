CREATE TABLE "_ActivityToOutcome" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ActivityToOutcome_AB_pkey" PRIMARY KEY ("A", "B")
);

CREATE INDEX "_ActivityToOutcome_B_index" ON "_ActivityToOutcome"("B");

ALTER TABLE "_ActivityToOutcome"
ADD CONSTRAINT "_ActivityToOutcome_A_fkey"
FOREIGN KEY ("A") REFERENCES "Activity"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "_ActivityToOutcome"
ADD CONSTRAINT "_ActivityToOutcome_B_fkey"
FOREIGN KEY ("B") REFERENCES "Outcome"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
