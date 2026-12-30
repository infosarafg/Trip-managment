-- نفّذه بعد bd.sql
ALTER TABLE Payments
  MODIFY payment_method ENUM('cash','baridimob','bank_transfer','card','online','other') NOT NULL,
  ADD receipt_path VARCHAR(255) NULL,
  ADD payment_date DATE NULL,
  ADD rejection_reason VARCHAR(500) NULL,
  ADD verified_by INT NULL,
  ADD verified_at DATETIME NULL;

CREATE TABLE AgencyPaymentInfo (
  field_key VARCHAR(20) PRIMARY KEY,
  field_value VARCHAR(255) NOT NULL
);
