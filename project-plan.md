# 🚀 LC Trade Finance Platform – Project Plan

## 📌 Project Title
Multi-Bank Letter of Credit (LC) Trade Finance Platform

---

## 🎯 Objective
To build a Web system where:
- Exporters create LC requests
- Banks submit offers
- Exporters select the best bank

---

## 🧩 Core Modules

1. Authentication (Register/Login)
2. LC Request Management
3. Document Upload
4. Bank Offer System
5. Bank Selection

---

## 🔄 Workflow

1. User Registration
2. Login (Role-based)
3. Exporter creates LC
4. Upload LC Documents
5. Banks view LC Requests
6. Banks submit Offers
7. Exporter selects Bank

---

## 👤 Roles

### EXPORTER
- Create LC
- Upload Documents
- Select Bank

### BANK
- View LC Requests
- Submit Offers

### ADMIN 
- Manage users

---

## 🏗️ Tech Stack

Backend:
- ASP.NET Core Web API
- Entity Framework Core

Database:
- PostgreSQL

Frontend (future):
- React

---

## 📦 Database Tables

- Users
- Exporters
- Banks
- LcRequests
- Documents
- BankOffers
- SelectedBank

---

## 🌐 API List (Web)

- POST /register
- POST /login
- POST /lc
- POST /documents
- GET /lc
- POST /offers
- POST /select-bank

---

## 📁 Folder Structure

- Controllers
- Models
- DTOs
- Data (DbContext + Mappings)
- Helpers
- Middleware

---

## ⏳ Timeline (Simple)

Day 1:
- Setup project
- Create models & DB

Day 2:
- Authentication APIs

Day 3:
- LC creation + documents

Day 4:
- Bank offers + selection

Day 5:
- Testing + bug fixing

---

## 🎯 Goal

Build a working MVP with:
- Clean architecture
- Web APIs
- Role-based flow

## Full Frontend Flow
Login
  ↓
Role Check
  ↓
------------------------
Exporter Flow:
  ↓
Create LC
  ↓
Upload Documents
  ↓
Wait for Offers
  ↓
View Offers
  ↓
Select Bank
------------------------
Bank Flow:
  ↓
View LC Requests
  ↓
Submit Offer

## 🔐 Roles and Their Usage

The system uses role-based access control to manage functionality.

### 1. EXPORTER
Purpose:
- Create Letter of Credit (LC)
- Upload LC documents
- View bank offers
- Select the best bank

Why needed:
Exporter is the main user who initiates the trade and requires financing.

---

### 2. BANK
Purpose:
- View LC requests created by exporters
- Analyze LC details
- Submit financing offers

Why needed:
Banks compete to provide the best financial offer to exporters.

---

### 3. ADMIN 
Purpose:
- Manage users
- Monitor system activity

Why needed:
To control and maintain the system 


## 🔄 Role-Based Application Flow

### Exporter Flow
1. Register / Login
2. Create LC Request
3. Upload Documents
4. Wait for Bank Offers
5. View Offers
6. Select Bank

---

### Bank Flow
1. Register / Login
2. View LC Requests
3. Submit Offer