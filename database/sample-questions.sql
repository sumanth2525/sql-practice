-- Sample Questions (Manual Insert)
-- These are example questions you can insert manually if AI generation is not available

USE SqlPracticeDB;
GO

-- Sample Question 1: Basic SELECT
IF NOT EXISTS (SELECT * FROM Questions WHERE Title = 'List All Employees')
BEGIN
    INSERT INTO Questions (Title, Topic, Difficulty, Prompt, SchemaContext, ReferenceQuery, Constraints, Explanation, CommonMistakes)
    VALUES (
        'List All Employees',
        'SELECT',
        'Basics',
        'Write a SQL query to retrieve all columns from the Employees table in the Practice schema. Order the results by EmployeeId.',
        '{"tables": ["Practice.Employees"], "description": "Employees table contains employee information"}',
        'SELECT * FROM Practice.Employees ORDER BY EmployeeId;',
        '{}',
        'This is a basic SELECT query. We use SELECT * to get all columns, FROM to specify the table, and ORDER BY to sort the results.',
        'Forgetting to specify the schema (Practice.Employees) or missing ORDER BY clause.'
    );
END
GO

-- Sample Question 2: WHERE Clause
IF NOT EXISTS (SELECT * FROM Questions WHERE Title = 'Find High Salary Employees')
BEGIN
    INSERT INTO Questions (Title, Topic, Difficulty, Prompt, SchemaContext, ReferenceQuery, Constraints, Explanation, CommonMistakes)
    VALUES (
        'Find High Salary Employees',
        'WHERE',
        'Basics',
        'Write a query to find all employees with a salary greater than 70000. Display their FirstName, LastName, and Salary.',
        '{"tables": ["Practice.Employees"], "description": "Employees table has Salary column"}',
        'SELECT FirstName, LastName, Salary FROM Practice.Employees WHERE Salary > 70000 ORDER BY Salary DESC;',
        '{"mustNotUseSelectStar": true}',
        'We use WHERE clause to filter rows based on a condition. Salary > 70000 filters for employees earning more than 70000.',
        'Using >= instead of >, or forgetting to specify column names and using SELECT *.'
    );
END
GO

-- Sample Question 3: JOIN
IF NOT EXISTS (SELECT * FROM Questions WHERE Title = 'Employees with Departments')
BEGIN
    INSERT INTO Questions (Title, Topic, Difficulty, Prompt, SchemaContext, ReferenceQuery, Constraints, Explanation, CommonMistakes)
    VALUES (
        'Employees with Departments',
        'JOIN',
        'Intermediate',
        'Write a query to display employee names along with their department names. Show FirstName, LastName, and DepartmentName.',
        '{"tables": ["Practice.Employees", "Practice.Departments"], "description": "Employees.DepartmentId joins to Departments.DepartmentId"}',
        'SELECT e.FirstName, e.LastName, d.DepartmentName FROM Practice.Employees e INNER JOIN Practice.Departments d ON e.DepartmentId = d.DepartmentId ORDER BY d.DepartmentName, e.LastName;',
        '{"mustUseJoin": true, "mustNotUseSelectStar": true}',
        'We use INNER JOIN to combine data from two tables. The join condition matches DepartmentId from both tables. Table aliases (e, d) make the query more readable.',
        'Forgetting the JOIN condition (ON clause), using WHERE for joining instead of JOIN, or not using table aliases leading to ambiguous column names.'
    );
END
GO

-- Sample Question 4: GROUP BY
IF NOT EXISTS (SELECT * FROM Questions WHERE Title = 'Department Salary Summary')
BEGIN
    INSERT INTO Questions (Title, Topic, Difficulty, Prompt, SchemaContext, ReferenceQuery, Constraints, Explanation, CommonMistakes)
    VALUES (
        'Department Salary Summary',
        'GROUP BY',
        'Intermediate',
        'Calculate the average salary for each department. Display DepartmentName and the average salary, ordered by average salary descending.',
        '{"tables": ["Practice.Employees", "Practice.Departments"], "description": "Need to join and group by department"}',
        'SELECT d.DepartmentName, AVG(e.Salary) AS AvgSalary FROM Practice.Employees e INNER JOIN Practice.Departments d ON e.DepartmentId = d.DepartmentId GROUP BY d.DepartmentName ORDER BY AvgSalary DESC;',
        '{"mustUseJoin": true, "mustUseGroupBy": true, "mustNotUseSelectStar": true}',
        'We use GROUP BY to aggregate data by department. AVG() calculates the average salary. We must include all non-aggregated columns in the GROUP BY clause.',
        'Forgetting to include DepartmentName in GROUP BY, or trying to select columns not in GROUP BY without aggregation.'
    );
END
GO

-- Sample Question 5: Window Functions
IF NOT EXISTS (SELECT * FROM Questions WHERE Title = 'Employee Salary Ranking')
BEGIN
    INSERT INTO Questions (Title, Topic, Difficulty, Prompt, SchemaContext, ReferenceQuery, Constraints, Explanation, CommonMistakes)
    VALUES (
        'Employee Salary Ranking',
        'Window Functions',
        'Advanced',
        'Rank employees by salary within their department. Show EmployeeId, FirstName, LastName, DepartmentName, Salary, and Rank.',
        '{"tables": ["Practice.Employees", "Practice.Departments"], "description": "Use window function to rank within department"}',
        'SELECT e.EmployeeId, e.FirstName, e.LastName, d.DepartmentName, e.Salary, RANK() OVER (PARTITION BY e.DepartmentId ORDER BY e.Salary DESC) AS SalaryRank FROM Practice.Employees e INNER JOIN Practice.Departments d ON e.DepartmentId = d.DepartmentId ORDER BY d.DepartmentName, SalaryRank;',
        '{"mustUseJoin": true, "mustUseWindow": true, "mustNotUseSelectStar": true}',
        'We use RANK() OVER with PARTITION BY to rank employees within each department. PARTITION BY groups by department, ORDER BY sorts by salary descending.',
        'Confusing RANK() with ROW_NUMBER(), forgetting PARTITION BY, or using GROUP BY instead of window functions.'
    );
END
GO

PRINT 'Sample questions inserted successfully!';
GO

