# CVE Database Explorer

A comprehensive web application for exploring Common Vulnerabilities and Exposures (CVE) records with advanced filtering, search capabilities, and real-time statistics dashboard.

## 🚀 Features

### Dashboard
- **Real-time Statistics**: Total CVE count, API status monitoring, and rate limit tracking
- **Severity Analysis**: Visual breakdown of CVE severity levels (Critical, High, Medium, Low)
- **Operating System Distribution**: Comprehensive OS vulnerability analysis
- **Recent CVEs**: Latest published vulnerabilities with CVSS scores
- **Automatic Sync**: Background synchronization with National Vulnerability Database

### CVE Explorer
- **Advanced Search**: Full-text search across CVE descriptions and IDs
- **Smart Filtering**: Filter by operating system and CVSS severity levels
- **Comprehensive Display**: Detailed CVE information including CVSS scores, affected products, and reference links
- **Responsive Design**: Optimized for desktop and mobile devices
- **Pagination**: Efficient navigation through large datasets

### Data Integration
- **NVD API Integration**: Real-time data from the National Vulnerability Database
- **CPE Parsing**: Automatic extraction of operating system information
- **Rate Limiting**: Intelligent API usage with built-in rate limiting
- **Offline Capability**: Local storage for improved performance

## 🛠 Technology Stack

### Frontend
- **React 18** with TypeScript for type safety
- **Vite** for fast development and building
- **TanStack Query** for server state management
- **Wouter** for lightweight routing
- **shadcn/ui** component library with Radix UI primitives
- **Tailwind CSS** for responsive styling

### Backend
- **Node.js** with Express.js framework
- **TypeScript** for type safety throughout the stack
- **Zod** for runtime validation
- **In-memory storage** with optional PostgreSQL support
- **Drizzle ORM** for database operations

### External Services
- **National Vulnerability Database (NVD) API v2.0**
- **PostgreSQL** (via Neon) for production data persistence

## 🚦 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <your-github-repo-url>
cd cve-database-explorer
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5000`

### Environment Variables (Optional)

For enhanced API rate limits, you can add an NVD API key:
```bash
# Create a .env file in the root directory
NVD_API_KEY=your_api_key_here
```

## 📊 Usage

### Dashboard
- View comprehensive statistics and system health
- Monitor API usage and rate limits
- Analyze vulnerability trends by severity and OS
- Access recent CVE publications

### CVE Explorer
- Search for specific vulnerabilities
- Filter by operating system (Windows, Linux, macOS, etc.)
- Filter by CVSS severity levels
- Sort by publication date, CVSS score, or CVE ID
- Navigate through results with pagination

## 🔧 API Endpoints

- `GET /api/stats` - System and API statistics
- `GET /api/dashboard/stats` - Detailed dashboard statistics
- `GET /api/cves/search` - Search CVEs with filters
- `GET /api/cves/:cveId` - Get specific CVE details
- `GET /api/sync/recent` - Sync recent CVEs from NVD
- `POST /api/sync/search` - Search and sync specific CVEs

## 📁 Project Structure

```
cve-database-explorer/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── lib/           # Utilities and configurations
│   │   └── hooks/         # Custom React hooks
├── server/                # Backend Express application
│   ├── services/          # External API integrations
│   ├── routes.ts          # API route definitions
│   └── storage.ts         # Data storage abstraction
├── shared/                # Shared types and schemas
└── README.md
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🔗 Data Sources

- [National Vulnerability Database (NVD)](https://nvd.nist.gov/) - Official U.S. government repository of standards-based vulnerability management data
- [CVE Program](https://cve.mitre.org/) - International cybersecurity effort to identify, define, and catalog publicly disclosed cybersecurity vulnerabilities

## 📞 Support

For support, please open an issue on GitHub or contact the development team.

---

Built with ❤️ using modern web technologies for cybersecurity professionals and researchers.