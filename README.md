# Matchbox

> **HackNC 2025 @ UNC Chapel Hill**
> Connecting donors with children in need through intelligent matching and personalized gift giving.

---

## Overview

**Matchbox** is an all-in-one platform that seamlessly connects donors with children in need based on shared interests, location, and preferences. Our mission is simple but powerful: **every child deserves gifts**, regardless of their economic status.

Through intelligent matching algorithms, AI-powered gift recommendations, and innovative image recognition technology, Matchbox makes charitable giving more personal, efficient, and impactful.

---

## The Problem

Traditional gift-giving programs face several challenges:
- Donors struggle to find children who match their interests and preferences
- Underrepresented students often receive less attention
- Manual data entry for organizations is time-consuming and error-prone
- Gift selection is generic and impersonal
- Tracking and transparency are limited

---

## Our Solution

Matchbox addresses these challenges through:

### For Donors
- **Smart Matching**: Our heuristic-based engine matches donors with children based on shared interests and location
- **Personalized Recommendations**: AI generates 120 ranked gift suggestions per child
- **Transparency**: 3D map visualization shows the distance between donors and recipients
- **Fair Distribution**: Algorithm ensures underrepresented students receive equal attention

### For Organizations
- **Efficient Registration**: Bulk import students with their interests and preferences
- **Image Recognition**: Upload student worksheets and let Gemini AI extract data automatically
- **Real-Time Tracking**: Monitor donations, matches, and gift fulfillment
- **Analytics Dashboard**: Track donation patterns and engagement metrics

---

## Key Features

### Intelligent Matching Engine
- Query, filter, score, and rank **1M+ profiles** in **sub-second response times**
- Heuristic-based algorithm ensures fair distribution
- Prioritizes underrepresented students
- Filters by interests, location, age, and preferences

### AI-Powered Gift Recommendations
- **120 ranked gift suggestions** per child
- Powered by **Google Gemini AI**
- Real-time product search with pricing and availability
- Personalized based on each child's unique interests

### Image Recognition
- Upload student worksheets as images
- Automatic data extraction using **Gemini Vision**
- Saves hours of manual data entry
- Supports bulk processing

### 3D Map Visualization
- **Mapbox** integration for interactive maps
- Shows distance between donor and recipient organization
- Visualizes impact geographically

### Scalable Data Pipeline
- Synthetic dataset of **1,000,000+ unique child profiles**
- **50GB dataset** with **180,000+ hand-drawn children's drawings** from Meta's open-source project
- **AWS EC2** for data processing
- **Digital Ocean S3** for distributed storage

---

## Tech Stack

### Frontend
- **Next.js 15** - React framework with server-side rendering
- **React 19** - UI component library
- **Tailwind CSS** - Utility-first styling
- **Mapbox GL** - 3D map visualization
- **Recharts** - Data visualization

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **Go** - High-performance data processing
- **Python** - Synthetic data generation and database manipulation

### Database & Authentication
- **PostgreSQL** (Railway) - Primary database with advanced SQL queries
- **Supabase** - Authentication and user management

### AI/ML
- **Google Gemini AI** - Image recognition and gift recommendations
- **Serper API** - Google Search integration for real-time product data

### Infrastructure
- **AWS EC2** - Large-scale data processing
- **Digital Ocean S3** - Distributed storage
- **Railway** - Production deployment

---

## Performance Highlights

- **Sub-second query times** on 1M+ records
- Efficient **SQL-based matching logic** executed directly in database
- **Database indexing** for optimal performance at scale
- Handles **concurrent requests** without degradation

---

## Installation

### Prerequisites
- Node.js 20+
- PostgreSQL database
- Supabase account
- Google Gemini API key
- Serper API key (optional, for gift search)

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/matchbox.git
   cd matchbox
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```

   Add the following to `.env.local`:
   ```env
   # Supabase
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

   # Database
   DATABASE_URL=your_postgresql_url

   # AI APIs
   GEMINI_API_KEY=your_gemini_api_key
   SERPER_API_KEY=your_serper_api_key

   # Mapbox
   NEXT_PUBLIC_MAPBOX_TOKEN=your_mapbox_token
   ```

4. **Run database migrations**
   ```bash
   npm run migrate
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

---

## Data Pipeline

### Synthetic Data Generation

To test at scale, we generated 1M+ realistic child profiles:

1. **Source Data**: Meta's 50GB dataset with 180,000+ children's drawings
2. **Processing**: AWS EC2 instance for fast processing and storage
3. **Storage**: Digital Ocean S3 bucket for distributed access
4. **Generation**: Python scripts created unique profiles with:
   - Realistic names and demographics
   - Diverse interests and hobbies
   - Geographic distribution
   - Age-appropriate preferences

### Running Data Generation

```bash
cd python
python data.py
```

---

## Database Architecture

Our PostgreSQL database uses:
- **Indexed columns** for fast lookups
- **Composite indexes** for multi-column queries
- **JSONB fields** for flexible interest storage
- **Materialized views** for complex aggregations
- **SQL-based scoring** for matching logic

---

## Challenges Overcome

### Challenge 1: Scalability
**Problem**: Matching algorithm needed to be fast, scalable, and fair across 1M+ profiles
**Solution**: Implemented SQL-based scoring directly in PostgreSQL with strategic indexing, achieving sub-second response times

### Challenge 2: API Integration
**Problem**: Complex integration between Gemini AI and Google Search scraper API
**Solution**: Built robust API orchestration layer that coordinates multiple AI services seamlessly

### Challenge 3: Deployment Issues
**Problem**: 500 Internal Server Error on Railway due to network configuration
**Solution**: Traced issue to database connection using internal-only URL from external environment; reconfigured with proper external endpoints

### Challenge 4: Data Processing
**Problem**: Processing 50GB dataset with 180k+ images
**Solution**: Leveraged AWS EC2's computational power and migrated to Digital Ocean S3 for efficient distributed storage

---

## What We Learned

- **Database Performance**: How indexing and query optimization can improve performance by orders of magnitude
- **DevOps**: The importance of understanding deployment environment network configurations
- **API Orchestration**: Techniques for coordinating multiple AI services and external APIs
- **Data Pipeline Design**: Best practices for processing and storing large-scale datasets
- **User-Centered Design**: Balancing feature richness with simplicity for diverse user types

---

## Future Roadmap

### Phase 1: Trust & Verification
- [ ] Organization verification system
- [ ] Background checks for high-volume donors
- [ ] Fraud detection and prevention
- [ ] Identity verification integration

### Phase 2: Payment & Fulfillment
- [ ] Stripe and PayPal integration
- [ ] Direct integration with major retailers (Amazon, Target, Walmart)
- [ ] Automated gift purchasing and shipping
- [ ] Order tracking and notifications

### Phase 3: Enhanced Analytics
- [ ] Advanced analytics dashboard for organizations
- [ ] Donation pattern insights
- [ ] Seasonal trend analysis
- [ ] Gift category popularity metrics
- [ ] Individual child engagement tracking

### Phase 4: Community Features
- [ ] Donor profiles and badges
- [ ] Impact stories and testimonials
- [ ] Social sharing capabilities
- [ ] Community forums

---

## Project Structure

```
matchbox/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── dashboard/         # Organization dashboard
│   ├── cart/              # Shopping cart
│   └── auth/              # Authentication flows
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   └── organization/     # Organization-specific components
├── lib/                   # Utilities and helpers
│   ├── api/              # API integrations (Gemini, Serper)
│   ├── supabase/         # Supabase client setup
│   └── utils/            # Utility functions
├── python/                # Data generation scripts
├── public/                # Static assets
└── types/                 # TypeScript type definitions
```

---

## Contributing

This project was built during HackNC 2025. While it's currently not open for contributions, we welcome feedback and suggestions!

---

## Team

Built with love at HackNC 2025 @ UNC Chapel Hill

---

## License

MIT License - see LICENSE file for details

---

## Acknowledgments

- **Meta AI** for the open-source children's drawings dataset
- **Google** for Gemini AI access
- **HackNC 2025** for the incredible hackathon experience
- **UNC Chapel Hill** for hosting

---

## Contact

For questions or feedback, please open an issue on GitHub.

---

**Made with ❤️ at HackNC 2025**

---

## Disclaimer

This project was developed with assistance from **Anthropic's Claude** that helped with code development, debugging, and technical implementation throughout HackNC 2025.
