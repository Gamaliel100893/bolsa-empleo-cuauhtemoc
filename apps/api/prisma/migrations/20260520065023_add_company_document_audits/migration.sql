-- CreateTable
CREATE TABLE "company_document_audits" (
    "id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "document_id" TEXT,
    "user_id" TEXT,
    "action" TEXT NOT NULL,
    "document_type" "DocumentType" NOT NULL,
    "file_name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "company_document_audits_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "company_document_audits" ADD CONSTRAINT "company_document_audits_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "company_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
