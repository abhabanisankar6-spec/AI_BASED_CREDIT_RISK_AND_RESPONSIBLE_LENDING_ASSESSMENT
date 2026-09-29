import os
import random
import numpy as np
import pandas as pd

FIRST_NAMES_MALE = [
    "Aarav", "Aditya", "Amit", "Anand", "Ankit", "Arjun", "Ashok", "Deepak", 
    "Dev", "Gaurav", "Harish", "Karan", "Kunal", "Manish", "Manoj", "Mayank", 
    "Naveen", "Nikhil", "Nitin", "Pankaj", "Pranav", "Prateek", "Rajat", "Ramesh", 
    "Ravi", "Rishi", "Rohan", "Sachin", "Sameer", "Sanjay", "Saurabh", "Shashank", 
    "Shivam", "Siddharth", "Suresh", "Tarun", "Varun", "Vikas", "Vinay", "Vivek"
]
FIRST_NAMES_FEMALE = [
    "Aadya", "Aakanksha", "Aditi", "Aishwarya", "Ananya", "Ankita", "Anushka", "Aparna", 
    "Deepika", "Divya", "Garima", "Isha", "Kavita", "Komal", "Meera", "Neha", 
    "Nikita", "Nisha", "Pallavi", "Pooja", "Prerna", "Preeti", "Radhika", "Rhea", 
    "Ritu", "Sakshi", "Shalini", "Shreya", "Simran", "Sneha", "Sonali", "Swati", 
    "Tanvi", "Tanya", "Vaishali", "Vandana", "Varsha", "Vidya", "Yamini", "Zoya"
]
LAST_NAMES = [
    "Agarwal", "Banerjee", "Bhatia", "Chakraborty", "Chauhan", "Chopra", "Das", "Deshmukh",
    "Dutta", "Ganguly", "Ghosh", "Goyal", "Gupta", "Iyer", "Jain", "Joshi", "Kapoor", 
    "Kashyap", "Kaul", "Khan", "Kulkarni", "Kumar", "Mahajan", "Malhotra", "Mehta", 
    "Mishra", "Mukherjee", "Nair", "Pandey", "Patel", "Pillai", "Prasad", "Rao", 
    "Reddy", "Roy", "Saxena", "Sen", "Shah", "Sharma", "Shukla", "Singh", "Singhal", 
    "Srivastava", "Trivedi", "Varma", "Verma", "Yadav"
]
BANKS_AND_BRANCHES = [
    ("State Bank of India", "SBIN", ["Nariman Point Main Branch, Mumbai", "Connaught Place Branch, New Delhi", "MG Road Branch, Bengaluru", "Park Street Branch, Kolkata", "Anna Salai Branch, Chennai", "Banjara Hills Branch, Hyderabad", "Navrangpura Branch, Ahmedabad", "Civil Lines Branch, Jaipur", "Sector 17 Branch, Chandigarh", "FC Road Branch, Pune"]),
    ("HDFC Bank", "HDFC", ["BKC Financial Centre, Mumbai", "Kasturba Gandhi Marg, New Delhi", "Indiranagar Branch, Bengaluru", "Salt Lake Sector V, Kolkata", "T Nagar Branch, Chennai", "Jubilee Hills Branch, Hyderabad", "Vastrapur Branch, Ahmedabad", "MI Road Branch, Jaipur", "Sector 35 Branch, Chandigarh", "Kalyani Nagar Branch, Pune"]),
    ("ICICI Bank", "ICIC", ["Bandra Kurla Complex, Mumbai", "Barakhamba Road Branch, New Delhi", "Koramangala Branch, Bengaluru", "Camac Street Branch, Kolkata", "Nungambakkam Branch, Chennai", "Madhapur HITEC City, Hyderabad", "SG Highway Branch, Ahmedabad", "Tonk Road Branch, Jaipur", "Sector 9 Branch, Chandigarh", "Aundh Branch, Pune"]),
    ("Axis Bank", "AXIS", ["Worli Corporate Branch, Mumbai", "Janpath Branch, New Delhi", "Whitefield ITPL Branch, Bengaluru", "Rashbehari Avenue, Kolkata", "Adyar Branch, Chennai", "Gachibowli Branch, Hyderabad", "Ashram Road Branch, Ahmedabad", "C-Scheme Branch, Jaipur", "Sector 22 Branch, Chandigarh", "Viman Nagar Branch, Pune"]),
    ("Punjab National Bank", "PUNB", ["Chandni Chowk Branch, New Delhi", "Fort Branch, Mumbai", "Residency Road Branch, Bengaluru", "Bowbazar Branch, Kolkata", "Mount Road Branch, Chennai", "Abids Branch, Hyderabad", "Relief Road Branch, Ahmedabad", "Johari Bazar Branch, Jaipur", "Sector 19 Branch, Chandigarh", "Shivaji Nagar Branch, Pune"]),
    ("Bank of Baroda", "BARB", ["Ballard Estate Branch, Mumbai", "Parliament Street, New Delhi", "Jayanagar Branch, Bengaluru", "BBD Bagh Branch, Kolkata", "Mylapore Branch, Chennai", "Secunderabad Branch, Hyderabad", "Alkapuri Main Branch, Vadodara", "Mansarovar Branch, Jaipur", "Sector 8 Branch, Chandigarh", "Kothrud Branch, Pune"]),
    ("Kotak Mahindra Bank", "KKBK", ["Nariman Point Branch, Mumbai", "South Extension Branch, New Delhi", "Lavelle Road Branch, Bengaluru", "Alipore Branch, Kolkata", "Alwarpet Branch, Chennai", "Kondapur Branch, Hyderabad", "Navrangpura Branch, Ahmedabad", "Raja Park Branch, Jaipur", "Sector 26 Branch, Chandigarh", "Baner Branch, Pune"]),
    ("Canara Bank", "CNRB", ["Town Hall Branch, Bengaluru", "Flora Fountain Branch, Mumbai", "Nehru Place Branch, New Delhi", "Gariahat Branch, Kolkata", "George Town Branch, Chennai", "Koti Branch, Hyderabad", "Maninagar Branch, Ahmedabad", "Ajmer Road Branch, Jaipur", "Sector 34 Branch, Chandigarh", "Camp Branch, Pune"]),
    ("IndusInd Bank", "INDB", ["Lower Parel Financial Centre, Mumbai", "Vasant Vihar Branch, New Delhi", "Richmond Road Branch, Bengaluru", "Chowringhee Branch, Kolkata", "Kilpauk Branch, Chennai", "Begumpet Branch, Hyderabad", "Prahlad Nagar Branch, Ahmedabad", "Malviya Nagar Branch, Jaipur", "Sector 43 Branch, Chandigarh", "Senapati Bapat Road, Pune"]),
    ("Union Bank of India", "UBIN", ["Nariman Point Branch, Mumbai", "Karol Bagh Branch, New Delhi", "Malleswaram Branch, Bengaluru", "Dalhousie Branch, Kolkata", "Egmore Branch, Chennai", "Somajiguda Branch, Hyderabad", "Paldi Branch, Ahmedabad", "Vidhyadhar Nagar Branch, Jaipur", "Sector 20 Branch, Chandigarh", "Hadapsar Branch, Pune"])
]

OCCUPATIONS = [
    ("Senior Software Architect", "Salaried Permanent", ">=7", 145000, 195000),
    ("Principal Data Scientist", "Salaried Permanent", ">=7", 160000, 220000),
    ("Vice President - Finance", "Salaried Permanent", ">=7", 190000, 260000),
    ("Chief Information Security Officer", "Salaried Permanent", ">=7", 210000, 290000),
    ("Senior Engineering Manager", "Salaried Permanent", ">=7", 175000, 240000),
    ("Management Consultant (Director)", "Salaried Permanent", ">=7", 180000, 250000),
    ("Software Engineer (Backend)", "Salaried Permanent", "4<=X<7", 85000, 125000),
    ("DevOps & Cloud Engineer", "Salaried Permanent", "4<=X<7", 90000, 130000),
    ("Digital Product Manager", "Salaried Permanent", "4<=X<7", 100000, 140000),
    ("Financial Analyst", "Salaried Permanent", "1<=X<4", 65000, 95000),
    ("Assistant General Manager - HR", "Govt / PSU Employee", "4<=X<7", 75000, 110000),
    ("Senior Clinical Pathologist", "Salaried Permanent", "4<=X<7", 80000, 115000),
    ("Quality Assurance Manager", "Salaried Permanent", "4<=X<7", 70000, 105000),
    ("Junior Software Associate", "Salaried Permanent", "1<=X<4", 40000, 58000),
    ("Customer Relationship Officer", "Salaried Permanent", "1<=X<4", 32000, 48000),
    ("Accounts Executive", "Salaried Permanent", "<1", 28000, 42000),
    ("Proprietor - Retail Chain", "Self-Employed Business", ">=7", 110000, 170000),
    ("Managing Partner - Legal Chambers", "Self-Employed Business", ">=7", 140000, 220000),
    ("Proprietor - Healthcare Clinic", "Self-Employed Business", ">=7", 130000, 190000),
    ("Founding Architect - Design Studio", "Self-Employed Business", "4<=X<7", 95000, 150000),
    ("Proprietor - Auto Component Dealership", "Self-Employed Business", "4<=X<7", 75000, 120000),
    ("Freelance UI/UX Consultant", "Contractual Professional", "1<=X<4", 60000, 95000)
]

def generate_customer_loan_dataset(n_samples=10000, seed=42):
    np.random.seed(seed)
    random.seed(seed)
    
    records = []
    
    purposes = ['home', 'auto', 'personal', 'business', 'education']
    housings = ['own', 'rent', 'for free']
    savings_statuses = ['>=1000', '500<=X<1000', '100<=X<500', '<100', 'no known savings']
    checking_statuses = ['>=200', '0<=X<200', '<0', 'no checking']
    credit_histories = ['all paid', 'existing paid', 'delayed previously', 'critical/other existing credit', 'no credits/all paid']

    # Curated first 6 demo profiles for hackathon presentation
    curated_records = [
        {
            "account_number": "ACC-78901234",
            "ifsc_code": "SBIN0001234",
            "bank_name": "State Bank of India",
            "branch_name": "Bandra Kurla Complex Branch, Mumbai",
            "full_name": "Rahul Sharma",
            "age": 38,
            "gender": "Male",
            "marital_status": "Single",
            "employment_status": "Salaried Permanent",
            "occupation": "Senior Systems Architect",
            "years_employed": ">=7",
            "phone": "+91 98230 45671",
            "housing": "own",
            "dependents": 1,
            "cibil_score": 795,
            "monthly_income": 95000.0,
            "monthly_expenses": 32000.0,
            "existing_debts": 8500.0,
            "requested_amount": 450000.0,
            "loan_duration": 24,
            "purpose": "auto",
            "checking_status": ">=200",
            "savings_status": ">=1000",
            "credit_history": "all paid",
            "installment_commitment": 2,
            "existing_credits": 1,
            "loan_default": 0
        },
        {
            "account_number": "ACC-45678901",
            "ifsc_code": "HDFC0004567",
            "bank_name": "HDFC Bank",
            "branch_name": "Connaught Place Branch, New Delhi",
            "full_name": "Vikram Mehta",
            "age": 23,
            "gender": "Male",
            "marital_status": "Divorced",
            "employment_status": "Contractual Professional",
            "occupation": "Digital Marketing Specialist",
            "years_employed": "<1",
            "phone": "+91 97112 88490",
            "housing": "rent",
            "dependents": 1,
            "cibil_score": 580,
            "monthly_income": 35000.0,
            "monthly_expenses": 28000.0,
            "existing_debts": 14000.0,
            "requested_amount": 600000.0,
            "loan_duration": 48,
            "purpose": "business",
            "checking_status": "<0",
            "savings_status": "<100",
            "credit_history": "delayed previously",
            "installment_commitment": 4,
            "existing_credits": 3,
            "loan_default": 1
        },
        {
            "account_number": "ACC-12345678",
            "ifsc_code": "ICIC0008901",
            "bank_name": "ICICI Bank",
            "branch_name": "Park Street Branch, Kolkata",
            "full_name": "Priya Sen",
            "age": 41,
            "gender": "Female",
            "marital_status": "Divorced",
            "employment_status": "Self-Employed Business",
            "occupation": "Private Sector Advisor",
            "years_employed": "4<=X<7",
            "phone": "+91 94331 09283",
            "housing": "own",
            "dependents": 2,
            "cibil_score": 685,
            "monthly_income": 125000.0,
            "monthly_expenses": 40000.0,
            "existing_debts": 25000.0,
            "requested_amount": 1200000.0,
            "loan_duration": 48,
            "purpose": "business",
            "checking_status": "0<=X<200",
            "savings_status": "500<=X<1000",
            "credit_history": "existing paid",
            "installment_commitment": 3,
            "existing_credits": 2,
            "loan_default": 0
        },
        {
            "account_number": "ACC-99887766",
            "ifsc_code": "AXIS0009988",
            "bank_name": "Axis Bank",
            "branch_name": "Indiranagar Branch, Bengaluru",
            "full_name": "Ananya Roy",
            "age": 42,
            "gender": "Female",
            "marital_status": "Married",
            "employment_status": "Salaried Permanent",
            "occupation": "FinTech Technology Lead",
            "years_employed": ">=7",
            "phone": "+91 98450 11223",
            "housing": "own",
            "dependents": 1,
            "cibil_score": 820,
            "monthly_income": 180000.0,
            "monthly_expenses": 55000.0,
            "existing_debts": 12000.0,
            "requested_amount": 350000.0,
            "loan_duration": 24,
            "purpose": "home",
            "checking_status": ">=200",
            "savings_status": ">=1000",
            "credit_history": "all paid",
            "installment_commitment": 1,
            "existing_credits": 1,
            "loan_default": 0
        },
        {
            "account_number": "ACC-55443322",
            "ifsc_code": "PUNB0005544",
            "bank_name": "Punjab National Bank",
            "branch_name": "Chandni Chowk Branch, New Delhi",
            "full_name": "Rajesh Gupta",
            "age": 34,
            "gender": "Male",
            "marital_status": "Married",
            "employment_status": "Self-Employed Business",
            "occupation": "Electronics Store Proprietor",
            "years_employed": "4<=X<7",
            "phone": "+91 98110 33445",
            "housing": "own",
            "dependents": 2,
            "cibil_score": 710,
            "monthly_income": 80000.0,
            "monthly_expenses": 35000.0,
            "existing_debts": 18000.0,
            "requested_amount": 650000.0,
            "loan_duration": 36,
            "purpose": "business",
            "checking_status": "0<=X<200",
            "savings_status": "100<=X<500",
            "credit_history": "existing paid",
            "installment_commitment": 3,
            "existing_credits": 2,
            "loan_default": 0
        },
        {
            "account_number": "ACC-33221100",
            "ifsc_code": "KKBK0003322",
            "bank_name": "Kotak Mahindra Bank",
            "branch_name": "Navrangpura Branch, Ahmedabad",
            "full_name": "Sunita Patel",
            "age": 29,
            "gender": "Female",
            "marital_status": "Single",
            "employment_status": "Salaried Permanent",
            "occupation": "Clinical Pathologist",
            "years_employed": "1<=X<4",
            "phone": "+91 98250 66778",
            "housing": "rent",
            "dependents": 1,
            "cibil_score": 775,
            "monthly_income": 65000.0,
            "monthly_expenses": 26000.0,
            "existing_debts": 7000.0,
            "requested_amount": 500000.0,
            "loan_duration": 36,
            "purpose": "auto",
            "checking_status": ">=200",
            "savings_status": "500<=X<1000",
            "credit_history": "all paid",
            "installment_commitment": 2,
            "existing_credits": 1,
            "loan_default": 0
        }
    ]
    records.extend(curated_records)

    start_idx = len(curated_records) + 1
    for i in range(start_idx, n_samples + 1):
        acc_num = f"ACC-{10000000 + i}"
        bank_tuple = BANKS_AND_BRANCHES[(i - 1) % len(BANKS_AND_BRANCHES)]
        bank_name, bank_code = bank_tuple[0], bank_tuple[1]
        branch_idx = (i * 3) % len(bank_tuple[2])
        branch_name = bank_tuple[2][branch_idx]
        ifsc_code = f"{bank_code}000{1000 + branch_idx * 111 + (i % 50)}"

        is_female = (i % 2 == 0)
        gender = "Female" if is_female else "Male"
        first_name = FIRST_NAMES_FEMALE[i % len(FIRST_NAMES_FEMALE)] if is_female else FIRST_NAMES_MALE[i % len(FIRST_NAMES_MALE)]
        last_name = LAST_NAMES[(i * 7 + 3) % len(LAST_NAMES)]
        full_name = f"{first_name} {last_name}"

        # 1. Base CIBIL score distribution (tri-modal: Prime 750+, Near-Prime 680-749, Subprime <650)
        cibil_tier = np.random.choice(['prime', 'near_prime', 'subprime'], p=[0.50, 0.32, 0.18])
        if cibil_tier == 'prime':
            cibil_score = int(np.random.normal(785, 25))
            cibil_score = min(max(cibil_score, 750), 890)
            credit_hist = np.random.choice(['all paid', 'existing paid'], p=[0.75, 0.25])
        elif cibil_tier == 'near_prime':
            cibil_score = int(np.random.normal(705, 20))
            cibil_score = min(max(cibil_score, 650), 749)
            credit_hist = np.random.choice(['existing paid', 'delayed previously', 'no credits/all paid'], p=[0.60, 0.25, 0.15])
        else:
            cibil_score = int(np.random.normal(590, 35))
            cibil_score = min(max(cibil_score, 320), 649)
            credit_hist = np.random.choice(['delayed previously', 'critical/other existing credit'], p=[0.45, 0.55])

        # 2. Age & Occupation
        age = int(np.random.normal(36, 9))
        age = min(max(age, 21), 64)
        
        occ_item = OCCUPATIONS[i % len(OCCUPATIONS)]
        occ_title, emp_status, years_emp, inc_min, inc_max = occ_item
        housing = np.random.choice(housings, p=[0.60, 0.32, 0.08])
        marital = "Single" if age < 26 else np.random.choice(["Married", "Married", "Single", "Divorced"], p=[0.60, 0.20, 0.10, 0.10])
        deps = 2 if marital == "Married" and age > 30 else 1
        phone = f"+91 {np.random.choice([98, 97, 96, 94, 91, 88])}{np.random.randint(10000000, 99999999)}"

        # 3. Monthly Income & Expenses (INR)
        monthly_income = float(int(np.random.normal((inc_min + inc_max) / 2, (inc_max - inc_min) / 4) / 1000) * 1000)
        monthly_income = min(max(monthly_income, 25000.0), 380000.0)
        monthly_expenses = float(int(monthly_income * np.random.uniform(0.25, 0.45) / 1000) * 1000)

        # Existing credits & debts
        if cibil_tier == 'prime':
            existing_credits = np.random.choice([0, 1, 2], p=[0.35, 0.45, 0.20])
            existing_debts = float(int(monthly_income * np.random.uniform(0.0, 0.18) / 1000) * 1000) if existing_credits > 0 else 0.0
            savings_stat = np.random.choice(['>=1000', '500<=X<1000'], p=[0.70, 0.30])
            checking_stat = np.random.choice(['>=200', '0<=X<200'], p=[0.80, 0.20])
        elif cibil_tier == 'near_prime':
            existing_credits = np.random.choice([1, 2, 3], p=[0.40, 0.45, 0.15])
            existing_debts = float(int(monthly_income * np.random.uniform(0.12, 0.32) / 1000) * 1000)
            savings_stat = np.random.choice(['500<=X<1000', '100<=X<500'], p=[0.50, 0.50])
            checking_stat = np.random.choice(['>=200', '0<=X<200', 'no checking'], p=[0.45, 0.45, 0.10])
        else:
            existing_credits = np.random.choice([2, 3, 4], p=[0.30, 0.45, 0.25])
            existing_debts = float(int(monthly_income * np.random.uniform(0.35, 0.65) / 1000) * 1000)
            savings_stat = np.random.choice(['<100', 'no known savings', '100<=X<500'], p=[0.55, 0.35, 0.10])
            checking_stat = np.random.choice(['<0', '0<=X<200', 'no checking'], p=[0.60, 0.25, 0.15])

        # 4. Loan request parameters
        purpose = np.random.choice(purposes, p=[0.32, 0.25, 0.20, 0.15, 0.08])
        if purpose == 'home':
            requested_amount = float(int(monthly_income * np.random.uniform(15, 35) / 50000) * 50000)
            loan_duration = np.random.choice([36, 48, 60, 72, 84], p=[0.10, 0.25, 0.35, 0.20, 0.10])
        elif purpose == 'auto':
            requested_amount = float(int(monthly_income * np.random.uniform(5, 12) / 25000) * 25000)
            loan_duration = np.random.choice([24, 36, 48, 60], p=[0.20, 0.40, 0.30, 0.10])
        elif purpose == 'business':
            requested_amount = float(int(monthly_income * np.random.uniform(6, 18) / 50000) * 50000)
            loan_duration = np.random.choice([12, 24, 36, 48], p=[0.25, 0.40, 0.25, 0.10])
        elif purpose == 'education':
            requested_amount = float(int(monthly_income * np.random.uniform(4, 10) / 25000) * 25000)
            loan_duration = np.random.choice([24, 36, 48], p=[0.30, 0.45, 0.25])
        else:
            requested_amount = float(int(monthly_income * np.random.uniform(2, 6) / 25000) * 25000)
            loan_duration = np.random.choice([12, 24, 36], p=[0.35, 0.45, 0.20])

        requested_amount = min(max(requested_amount, 50000.0), 4000000.0)

        # Monthly EMI calculation (10.5% p.a.)
        r = (10.5 / 100.0) / 12.0
        n = int(loan_duration)
        emi = (requested_amount * r) / (1.0 - (1.0 + r)**(-n))
        dti = (existing_debts + emi) / monthly_income
        installment_commitment = min(max(int(round((emi / monthly_income) * 10)), 1), 4)

        # 5. Default Probability & Target Label
        cibil_risk = max(0.0, (800.0 - cibil_score) / 450.0)
        dti_risk = max(0.0, (dti - 0.30) * 1.5)
        hist_risk = 0.40 if credit_hist in ['critical/other existing credit', 'delayed previously'] else 0.05
        chk_risk = 0.25 if checking_stat == '<0' else 0.02
        sav_risk = 0.20 if savings_stat in ['<100', 'no known savings'] else 0.02

        latent_default_score = (cibil_risk * 0.45) + (dti_risk * 0.30) + (hist_risk * 0.15) + (chk_risk * 0.05) + (sav_risk * 0.05)
        noise = np.random.normal(0, 0.05)
        default_prob = 1.0 / (1.0 + np.exp(-((latent_default_score + noise - 0.40) * 8.0)))
        loan_default = 1 if np.random.rand() < default_prob else 0

        record = {
            'account_number': acc_num,
            'ifsc_code': ifsc_code,
            'bank_name': bank_name,
            'branch_name': branch_name,
            'full_name': full_name,
            'age': age,
            'gender': gender,
            'marital_status': marital,
            'employment_status': emp_status,
            'occupation': occ_title,
            'years_employed': years_emp,
            'phone': phone,
            'housing': housing,
            'dependents': deps,
            'cibil_score': cibil_score,
            'monthly_income': monthly_income,
            'monthly_expenses': monthly_expenses,
            'existing_debts': existing_debts,
            'requested_amount': requested_amount,
            'loan_duration': int(loan_duration),
            'purpose': purpose,
            'checking_status': checking_stat,
            'savings_status': savings_stat,
            'credit_history': credit_hist,
            'installment_commitment': installment_commitment,
            'existing_credits': int(existing_credits),
            'loan_default': loan_default
        }
        records.append(record)

    df = pd.DataFrame(records)
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out_path = os.path.join(base_dir, "data", "customer_loans.csv")
    df.to_csv(out_path, index=False)
    print(f"Successfully generated {len(df)} comprehensive customer records -> {out_path}")
    print(f"Default rate: {df['loan_default'].mean():.2%}, Average CIBIL: {df['cibil_score'].mean():.1f}")
    return out_path

if __name__ == "__main__":
    generate_customer_loan_dataset(10000)
