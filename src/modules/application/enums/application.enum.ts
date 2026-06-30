export enum SchoolApplicationStatus {
  APPLICATION_COMPLETED = 'application_completed',
  DOCUMENT_SUPPLEMENTATION = 'document_supplementation',
  PAPER_WORK_PASSED = 'paper_work_passed',
  FINAL_PASS = 'final_pass',
  FAILED = 'failed',
}

export enum JobApplicationStatus {
  APPLICATION_COMPLETED = 'application_completed',
  DOCUMENT_SUPPLEMENTATION = 'document_supplementation',
  PAPER_WORK_PASSED = 'paper_work_passed',
  FINAL_PASS = 'final_pass',
  FAILED = 'failed',
}

export enum StudentType {
  NEW = 'new_student',
  TRANSFER = 'trf_student',
}

export enum EmploymentType {
  CONTRACT = 'contract',
  REGULAR = 'regular',
  DISPATCHED = 'dispatched',
}

export enum GraduationCategory {
  HIGH_SCHOOL = 'high_school_graduation',
  COLLEGE_2_3_YEAR = 'college_graduation_2nd_3rd_year',
  COLLEGE_4_YEAR = 'college_graduation_4th_year',
  GRADUATE = 'graduate_graduation',
}

export enum DegreeType {
  ASSOCIATE = 'Associate_degree',
  BACHELOR = 'Bachelor_degree',
  MASTER = 'Master_degree',
  DOCTORATE = 'Doctorate',
  DOCTORATE_MASTER = 'Doctorate_Master',
}

export enum SchoolApplicationDocumentStatus {
  RE_REGISTER = 're_register',
  CONFIRMED = 'confirmed',
  AWAIT_REVIEW = 'await_review',
}

export enum JobApplicationDocumentStatus {
  RE_REGISTER = 're_register',
  CONFIRMED = 'confirmed',
  AWAIT_REVIEW = 'await_review',
}

export enum JobApplicationDocumentType {
  SELF_INTRODUCTION = 'selfIntroduction',
  PERSONAL_RESUME = 'personalResume',
  PORTFOLIO = 'portfolio',
  TOPIK_OR_ENGLISH_TRANSCRIPT = 'topikOrEnglishTranscript',
  RELATED_QUALIFICATIONS = 'relatedQualifications',
  KOREAN_LANG_COURSE_CERT_AT_DOMESTIC_UNI = 'koreanLangCourseCertAtDomesticUni',
  ETC = 'etc',
}

export enum SchoolApplicationDocumentType {
  APPLICATION_FOR_ADMISSION = 'applicationForAdmission',
  SELF_INTRODUCTION = 'selfIntroduction',
  ACADEMIC_CONSENT_FORM = 'academicConsentForm',
  HIGH_SCHOOL_GRADUATION_CERT = 'highSchoolGraduationCert',
  HIGH_SCHOOL_TRANSCRIPT = 'highSchoolTranscript',
  CERT_OF_FOREIGN_NATIONALITY_MOTHER = 'certOfForeignNationalityMother',
  CERT_OF_FOREIGN_NATIONALITY_APPLICANT = 'certOfForeignNationalityApplicant',
  CERT_OF_FAMILY_RELATIONSHIP = 'certOfFamilyRelationship',
  COPY_OF_ALIEN_REG_CARD = 'copyOfAlienRegCard',
  TOPIK_OR_ENGLISH_TRANSCRIPT = 'topikOrEnglishTranscript',
  BANK_STATEMENT = 'bankStatement',
  KOREAN_LANG_COURSE_CERT_AT_DOMESTIC_UNI = 'koreanLangCourseCertAtDomesticUni',
  PROOF_OF_UNIVERSITY_ATTENDANCE = 'proofOfUniversityAttendance',
  UNIVERSITY_TRANSCRIPT = 'universityTranscript',
  CERT_OF_FOREIGN_NATIONALITY_FATHER = 'certOfForeignNationalityFather',
  ETC = 'etc',
}
