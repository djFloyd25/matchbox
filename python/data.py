import csv
import random
import os
from datetime import datetime, timedelta
import psycopg2
from psycopg2.extras import execute_batch
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# id: A unique identifier for the child.
# organization_id: The ID of the organization the child is associated with.
# first_name: The child's first name.
# age: The child's current age.
# gender: The child's gender.
# birthday: The child's date of birth.
# state_location: The state where the child is located.
# grade_level: The child's grade in school.
# bio: A short biography or description.
# ethnicity: The child's ethnicity.
# interests: A list of the child's interests.
# status: The child's current status ('active', 'inactive', or 'matched').

# Loads in first name values from csv organized by gender
def load_names():
    """Load first names from the CSV file organized by gender"""
    names = {'male': set(), 'female': set()}
    with open('Popular_Baby_Names.csv', 'r') as file:
        csv_reader = csv.DictReader(file)
        for row in csv_reader:
            gender = row["Gender"].lower()
            name = row["Child's First Name"].strip()
            if gender == 'male':
                names['male'].add(name)
            elif gender == 'female':
                names['female'].add(name)

    # Convert sets to lists and return
    return {
        'male': list(names['male']),
        'female': list(names['female'])
    }

# Returns random age from 3-17
def get_age():
    """Generate a random age between 0 and 17"""
    return random.randint(0, 17)

# Returns male or female randomly
def get_gender():
    """Return a random gender"""
    genders = ['male', 'female']
    return random.choice(genders)

# Returns a random birthday
def generate_birthday(age):
    """Generate a birthday based on the age"""
    today = datetime.now()
    birth_year = today.year - age
    # Random day within the birth year
    start_date = datetime(birth_year, 1, 1)
    end_date = datetime(birth_year, 12, 31)
    random_days = random.randint(0, (end_date - start_date).days)
    birthday = start_date + timedelta(days=random_days)
    return birthday.strftime('%Y-%m-%d')

# Returns a random state
def get_state():
    """Return a random US state"""
    states = [
        'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado',
        'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho',
        'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana',
        'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
        'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
        'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
        'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon',
        'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
        'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
        'West Virginia', 'Wisconsin', 'Wyoming'
    ]
    return random.choice(states)

# Returns a grade_level based on age
def get_grade_level(age):
    """Calculate grade level based on age"""
    # Assuming kindergarten starts at age 5
    if age < 5:
        return 'Pre-K'
    elif age >= 5 and age <= 18:
        return str(age - 5)
    else:
        return '12+'

# Returns a random bio from a list of 10 bios
def generate_bio():
    """Generate a random bio"""
    bios = [
        "Loves to read and explore new adventures in books.",
        "Energetic and loves playing sports, especially soccer.",
        "Creative artist who enjoys painting and drawing.",
        "Curious about science and loves conducting experiments.",
        "Musical talent who plays instruments and sings.",
        "Outdoor enthusiast who loves hiking and camping.",
        "Animal lover who dreams of becoming a veterinarian.",
        "Tech-savvy kid who enjoys coding and building robots.",
        "Aspiring chef who loves to cook and bake.",
        "Nature lover who enjoys gardening and caring for plants."
    ]
    return random.choice(bios)

# Returns a random ethnicity
def get_ethnicity():
    """Return a random ethnicity"""
    ethnicities = ['Asian', 'Black', 'White', 'Indian', 'Middle Eastern', 'Latino Hispanic']
    return random.choice(ethnicities)

# Returns 1-3 different interests
def get_interests():
    """Generate 1-3 random interests"""
    all_interests = [
        'Toys & Games',
        'Books',
        'Sports & Outdoors',
        'Arts & Crafts',
        'Electronics',
        'Clothing',
        'School Supplies',
        'Music'
    ]
    num_interests = random.randint(1, 3)
    return random.sample(all_interests, num_interests)

def get_status():
    """Return default status"""
    return 'active'

def setup_database():
    """Create the database tables if they don't exist"""
    database_url = os.getenv('DATABASE_URL')
    if not database_url:
        raise Exception("DATABASE_URL environment variable not set")

    conn = psycopg2.connect(database_url)
    cursor = conn.cursor()

    try:
        print("Setting up database tables...")

        # Drop existing tables if they exist (children first due to foreign key)
        print("Dropping existing tables if they exist...")
        cursor.execute("DROP TABLE IF EXISTS children CASCADE")
        cursor.execute("DROP TABLE IF EXISTS organizations CASCADE")
        print("Existing tables dropped.")

        # Create organizations table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS organizations (
                id INTEGER PRIMARY KEY,
                name TEXT,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """)

        # Create children table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS children (
                id INTEGER PRIMARY KEY,
                organization_id INTEGER REFERENCES organizations(id) NOT NULL,
                first_name TEXT NOT NULL,
                age INTEGER NOT NULL,
                gender TEXT,
                birthday DATE NOT NULL,
                state_location TEXT,
                grade_level TEXT,
                bio TEXT,
                ethnicity TEXT,
                interests TEXT[],
                status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'matched')),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """)

        # Create indexes for faster queries
        cursor.execute("""
            CREATE INDEX IF NOT EXISTS idx_children_organization ON children(organization_id)
        """)
        cursor.execute("""
            CREATE INDEX IF NOT EXISTS idx_children_status ON children(status)
        """)
        cursor.execute("""
            CREATE INDEX IF NOT EXISTS idx_children_birthday ON children(birthday)
        """)
        cursor.execute("""
            CREATE INDEX IF NOT EXISTS idx_children_state_location ON children(state_location)
        """)

        conn.commit()
        print("Database tables created successfully!")

    except Exception as e:
        print(f"Error creating tables: {e}")
        conn.rollback()
        raise
    finally:
        cursor.close()
        conn.close()

def run(first_names):
    """Main function to generate and insert child profiles"""
    # Connect to the database
    database_url = os.getenv('DATABASE_URL')
    if not database_url:
        raise Exception("DATABASE_URL environment variable not set")

    conn = psycopg2.connect(database_url)
    cursor = conn.cursor()

    print("Connected to database successfully!")
    print("Starting data generation and insertion...")

    # Batch configuration
    batch_size = 1000
    total_records = 1000000
    batch = []

    child_id = 1
    org_id = 1

    try:
        # First, insert all organizations (11,000 orgs for 110,000 children)
        print("Creating organizations...")
        org_batch = []
        num_organizations = (total_records // 10)
        for org_num in range(1, num_organizations + 1):
            org_batch.append((org_num, f"Organization {org_num}"))

            if len(org_batch) >= batch_size:
                org_insert_query = "INSERT INTO organizations (id, name) VALUES (%s, %s) ON CONFLICT (id) DO NOTHING"
                execute_batch(cursor, org_insert_query, org_batch)
                conn.commit()
                print(f"Organizations: {len(org_batch)} inserted")
                org_batch = []

        # Insert remaining organizations
        if org_batch:
            org_insert_query = "INSERT INTO organizations (id, name) VALUES (%s, %s) ON CONFLICT (id) DO NOTHING"
            execute_batch(cursor, org_insert_query, org_batch)
            conn.commit()
            print(f"Organizations: {len(org_batch)} inserted")

        print(f"Created {num_organizations} organizations!\n")

        for i in range(total_records):
            # Increment organization ID every 10 children
            if i > 0 and i % 10 == 0:
                org_id += 1

            # Generate child profile
            age = get_age()
            gender = get_gender()
            # Select name based on gender
            first_name = random.choice(first_names[gender])
            birthday = generate_birthday(age)
            state_location = get_state()
            grade_level = get_grade_level(age)
            bio = generate_bio()
            ethnicity = get_ethnicity()
            interests = get_interests()
            status = get_status()

            # Add to batch
            batch.append((
                child_id,
                org_id,
                first_name,
                age,
                gender,
                birthday,
                state_location,
                grade_level,
                bio,
                ethnicity,
                interests,
                status
            ))

            child_id += 1

            # Insert batch when it reaches batch_size
            if len(batch) >= batch_size:
                insert_query = """
                    INSERT INTO children
                    (id, organization_id, first_name, age, gender, birthday,
                     state_location, grade_level, bio, ethnicity, interests, status)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """
                execute_batch(cursor, insert_query, batch)
                conn.commit()

                print(f"Progress: {i + 1}/{total_records} records inserted ({((i + 1) / total_records * 100):.1f}%)")

                # Clear batch
                batch = []

        # Insert remaining records
        if batch:
            insert_query = """
                INSERT INTO children
                (id, organization_id, first_name, age, gender, birthday,
                 state_location, grade_level, bio, ethnicity, interests, status)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """
            execute_batch(cursor, insert_query, batch)
            conn.commit()
            print(f"Progress: {total_records}/{total_records} records inserted (100.0%)")

        print(f"\nSuccessfully inserted {total_records} child profiles!")

    except Exception as e:
        print(f"Error during insertion: {e}")
        conn.rollback()
        raise
    finally:
        cursor.close()
        conn.close()
        print("Database connection closed.")


def main():
    """Main entry point"""
    print("Loading first names from CSV...")
    first_names = load_names()
    print(f"Loaded {len(first_names['male'])} male names and {len(first_names['female'])} female names")

    print("\nSetting up database schema...")
    setup_database()

    print("\nStarting data generation and insertion process...")
    run(first_names)

if __name__ == '__main__':
    main()