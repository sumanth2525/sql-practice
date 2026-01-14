-- ============================================
-- SQL Practice App - Quick Setup Script
-- Run this in SQL Server Management Studio
-- ============================================

USE master;
GO

-- Create database
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'SqlPracticeDB')
BEGIN
    CREATE DATABASE SqlPracticeDB;
    PRINT 'Database SqlPracticeDB created successfully!';
END
ELSE
BEGIN
    PRINT 'Database SqlPracticeDB already exists.';
END
GO

USE SqlPracticeDB;
GO

-- ============================================
-- Core Application Tables
-- ============================================

-- Users table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Users')
BEGIN
    CREATE TABLE Users (
        UserId INT PRIMARY KEY IDENTITY(1,1),
        Email NVARCHAR(255) UNIQUE NOT NULL,
        Name NVARCHAR(255) NOT NULL,
        CreatedAt DATETIME2 DEFAULT GETDATE(),
        LastLoginAt DATETIME2 NULL
    );
    PRINT 'Table Users created.';
END
GO

-- Questions table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Questions')
BEGIN
    CREATE TABLE Questions (
        QuestionId INT PRIMARY KEY IDENTITY(1,1),
        Title NVARCHAR(500) NOT NULL,
        Topic NVARCHAR(100) NOT NULL,
        Difficulty NVARCHAR(20) NOT NULL CHECK (Difficulty IN ('Basics', 'Intermediate', 'Advanced')),
        Prompt NVARCHAR(MAX) NOT NULL,
        SchemaContext NVARCHAR(MAX) NULL,
        ReferenceQuery NVARCHAR(MAX) NOT NULL,
        Constraints NVARCHAR(MAX) NULL,
        StarterCode NVARCHAR(MAX) NULL,
        Explanation NVARCHAR(MAX) NULL,
        CommonMistakes NVARCHAR(MAX) NULL,
        CreatedByAI BIT DEFAULT 1,
        CreatedAt DATETIME2 DEFAULT GETDATE(),
        IsActive BIT DEFAULT 1
    );
    PRINT 'Table Questions created.';
END
GO

-- Attempts table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Attempts')
BEGIN
    CREATE TABLE Attempts (
        AttemptId INT PRIMARY KEY IDENTITY(1,1),
        UserId INT NOT NULL FOREIGN KEY REFERENCES Users(UserId),
        QuestionId INT NOT NULL FOREIGN KEY REFERENCES Questions(QuestionId),
        SubmittedQuery NVARCHAR(MAX) NOT NULL,
        Status NVARCHAR(20) NOT NULL CHECK (Status IN ('Accepted', 'Wrong', 'Error', 'Timeout', 'Blocked')),
        RuntimeMs INT NULL,
        RowsReturned INT NULL,
        ErrorMessage NVARCHAR(MAX) NULL,
        ResultPreviewJson NVARCHAR(MAX) NULL,
        ExpectedHash NVARCHAR(64) NULL,
        ActualHash NVARCHAR(64) NULL,
        CreatedAt DATETIME2 DEFAULT GETDATE()
    );
    PRINT 'Table Attempts created.';
END
GO

-- UserTopicStats table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'UserTopicStats')
BEGIN
    CREATE TABLE UserTopicStats (
        StatId INT PRIMARY KEY IDENTITY(1,1),
        UserId INT NOT NULL FOREIGN KEY REFERENCES Users(UserId),
        Topic NVARCHAR(100) NOT NULL,
        TotalAttempts INT DEFAULT 0,
        AcceptedCount INT DEFAULT 0,
        AvgRuntimeMs FLOAT NULL,
        LastAttemptAt DATETIME2 NULL,
        UNIQUE (UserId, Topic)
    );
    PRINT 'Table UserTopicStats created.';
END
GO

-- Datasets table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Datasets')
BEGIN
    CREATE TABLE Datasets (
        DatasetId INT PRIMARY KEY IDENTITY(1,1),
        Name NVARCHAR(255) NOT NULL,
        Description NVARCHAR(MAX) NULL,
        SchemaDefinition NVARCHAR(MAX) NOT NULL,
        IsActive BIT DEFAULT 1,
        CreatedAt DATETIME2 DEFAULT GETDATE()
    );
    PRINT 'Table Datasets created.';
END
GO

-- QuestionDataset mapping
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'QuestionDatasets')
BEGIN
    CREATE TABLE QuestionDatasets (
        QuestionId INT NOT NULL FOREIGN KEY REFERENCES Questions(QuestionId),
        DatasetId INT NOT NULL FOREIGN KEY REFERENCES Datasets(DatasetId),
        PRIMARY KEY (QuestionId, DatasetId)
    );
    PRINT 'Table QuestionDatasets created.';
END
GO

-- ============================================
-- Indexes for Performance
-- ============================================

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Attempts_UserId')
    CREATE NONCLUSTERED INDEX IX_Attempts_UserId ON Attempts(UserId);
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Attempts_QuestionId')
    CREATE NONCLUSTERED INDEX IX_Attempts_QuestionId ON Attempts(QuestionId);
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Attempts_CreatedAt')
    CREATE NONCLUSTERED INDEX IX_Attempts_CreatedAt ON Attempts(CreatedAt);
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_UserTopicStats_UserId')
    CREATE NONCLUSTERED INDEX IX_UserTopicStats_UserId ON UserTopicStats(UserId);
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Questions_Topic')
    CREATE NONCLUSTERED INDEX IX_Questions_Topic ON Questions(Topic);
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Questions_Difficulty')
    CREATE NONCLUSTERED INDEX IX_Questions_Difficulty ON Questions(Difficulty);
GO

-- ============================================
-- Practice Schema (Sandbox for User Queries)
-- ============================================

-- Create Practice schema
IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = 'Practice')
BEGIN
    EXEC('CREATE SCHEMA Practice');
    PRINT 'Schema Practice created.';
END
GO

-- Employees table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Employees' AND schema_id = SCHEMA_ID('Practice'))
BEGIN
    CREATE TABLE Practice.Employees (
        EmployeeId INT PRIMARY KEY IDENTITY(1,1),
        FirstName NVARCHAR(100) NOT NULL,
        LastName NVARCHAR(100) NOT NULL,
        Email NVARCHAR(255) UNIQUE NOT NULL,
        DepartmentId INT NOT NULL,
        Salary DECIMAL(10,2) NOT NULL,
        HireDate DATE NOT NULL,
        ManagerId INT NULL
    );
    PRINT 'Table Practice.Employees created.';
END
GO

-- Departments table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Departments' AND schema_id = SCHEMA_ID('Practice'))
BEGIN
    CREATE TABLE Practice.Departments (
        DepartmentId INT PRIMARY KEY IDENTITY(1,1),
        DepartmentName NVARCHAR(100) NOT NULL,
        Location NVARCHAR(100) NULL,
        Budget DECIMAL(12,2) NULL
    );
    PRINT 'Table Practice.Departments created.';
END
GO

-- Sales table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Sales' AND schema_id = SCHEMA_ID('Practice'))
BEGIN
    CREATE TABLE Practice.Sales (
        SaleId INT PRIMARY KEY IDENTITY(1,1),
        EmployeeId INT NOT NULL,
        ProductName NVARCHAR(200) NOT NULL,
        SaleDate DATE NOT NULL,
        Amount DECIMAL(10,2) NOT NULL,
        Quantity INT NOT NULL
    );
    PRINT 'Table Practice.Sales created.';
END
GO

-- ============================================
-- Insert Sample Data
-- ============================================

-- Departments
IF NOT EXISTS (SELECT * FROM Practice.Departments)
BEGIN
    INSERT INTO Practice.Departments (DepartmentName, Location, Budget) VALUES
    ('Engineering', 'New York', 500000),
    ('Sales', 'Chicago', 300000),
    ('Marketing', 'Los Angeles', 250000),
    ('HR', 'Boston', 150000);
    PRINT 'Sample departments inserted.';
END
GO

-- Employees
IF NOT EXISTS (SELECT * FROM Practice.Employees)
BEGIN
    INSERT INTO Practice.Employees (FirstName, LastName, Email, DepartmentId, Salary, HireDate, ManagerId) VALUES
    ('John', 'Doe', 'john.doe@company.com', 1, 75000, '2020-01-15', NULL),
    ('Jane', 'Smith', 'jane.smith@company.com', 1, 80000, '2019-03-20', 1),
    ('Bob', 'Johnson', 'bob.johnson@company.com', 2, 65000, '2021-06-10', NULL),
    ('Alice', 'Williams', 'alice.williams@company.com', 2, 70000, '2020-11-05', 3),
    ('Charlie', 'Brown', 'charlie.brown@company.com', 3, 60000, '2022-02-14', NULL),
    ('Diana', 'Davis', 'diana.davis@company.com', 4, 55000, '2021-09-01', NULL);
    PRINT 'Sample employees inserted.';
END
GO

-- Sales
IF NOT EXISTS (SELECT * FROM Practice.Sales)
BEGIN
    INSERT INTO Practice.Sales (EmployeeId, ProductName, SaleDate, Amount, Quantity) VALUES
    (3, 'Product A', '2023-01-15', 1000, 5),
    (4, 'Product B', '2023-01-20', 2000, 10),
    (3, 'Product A', '2023-02-10', 1500, 8),
    (4, 'Product C', '2023-02-15', 3000, 15),
    (3, 'Product B', '2023-03-05', 2500, 12);
    PRINT 'Sample sales data inserted.';
END
GO

-- ============================================
-- Verification
-- ============================================

PRINT '';
PRINT '========================================';
PRINT 'SETUP COMPLETE!';
PRINT '========================================';
PRINT 'Database: SqlPracticeDB';
PRINT 'Tables created:';
SELECT name AS TableName FROM sys.tables ORDER BY name;
PRINT '';
PRINT 'Practice schema tables:';
SELECT TABLE_SCHEMA + '.' + TABLE_NAME AS TableName 
FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_SCHEMA = 'Practice'
ORDER BY TABLE_NAME;
PRINT '';
PRINT 'Sample data counts:';
SELECT 'Departments' AS TableName, COUNT(*) AS RowCount FROM Practice.Departments
UNION ALL
SELECT 'Employees', COUNT(*) FROM Practice.Employees
UNION ALL
SELECT 'Sales', COUNT(*) FROM Practice.Sales;
GO

