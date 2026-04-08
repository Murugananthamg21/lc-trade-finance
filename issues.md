# ⚠️ Project Issues – LC Trade Finance Platform

## 🔴 Current Issues

### 1. Role not assigned during registration
- Problem: Users created without role
- Fix: Add Role in Register DTO

---

### 2. File upload path issues
- Problem: Files not saving correctly
- Fix: Ensure /uploads folder exists

---

### 3. Login validation
- Problem: Incorrect credentials handling
- Fix: Add proper null check

---

### 4. Duplicate offers from same bank
- Problem: Bank can submit multiple offers
- Fix: Add check for existing offer (future)

---

## 🟡 Improvements Needed

- Add JWT authentication
- Add role-based authorization
- Improve API response format
- Add proper status handling

---

## 🟢 Resolved Issues

- Fixed entity mapping errors
- Fixed database connection issues
- Fixed DTO missing fields

---

## 🚨 Risks

- No authentication security (currently basic)
- No input validation
- File upload security risk

---

## 🧠 Notes

- Current version is MVP
- Security improvements will be added later