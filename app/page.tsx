import { ArrowRight, Gift, Heart, Users } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function Home() {
  // Middleware handles authentication and redirects
  // This page is only shown to unauthenticated users

  return (
    <div className="min-h-screen bg-[#f0eee6]">
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#f0eee6]">
        <div className="w-full px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-black">Matchbox</h1>
            </div>
            <div className="flex items-center gap-6">
              <Link
                href="https://devpost.com/submit-to/25566-hacknc-2025/manage/submissions/821964-matchbox/project_details/edit"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-gray-700 hover:text-gray-900 transition-colors"
              >
                About
              </Link>
              <Link
                href="https://github.com/lexemjoe/matchbox/tree/main"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-gray-700 hover:text-gray-900 transition-colors"
              >
                GitHub
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-lg text-gray-700 bg-white border-2 border-gray-300 hover:bg-gray-50 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-lg text-white bg-[#4B9CD3] hover:bg-[#3A7BA8] transition-colors"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative bg-[#f0eee6] min-h-screen flex items-center">
        <div className="container mx-auto px-4 pt-44 pb-20">
          <div className="grid lg:grid-cols-[3fr_1fr] gap-16 items-center">
            {/* Left Column - Text Content */}
            <div className="space-y-8">
              <div className="space-y-4">
                {/* Heading */}
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-black leading-tight">
                  Connect <span className="underline decoration-[#4B9CD3] decoration-[6px] underline-offset-8 text-[#4B9CD3]">donors</span> with <span className="underline decoration-[#4B9CD3] decoration-[6px] underline-offset-8 text-[#4B9CD3]">children</span> in need
                </h1>

                {/* Subtitle */}
                <p className="text-lg md:text-xl text-gray-700 leading-relaxed max-w-xl">
                  Matchbox makes giving personal and effortless, using intelligent matching to connect you with a child in need, AI to suggest the perfect gift, and a fully integrated platform to handle payments and shipping.
                </p>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold rounded-lg text-white bg-[#4B9CD3] hover:bg-[#3A7BA8] transition-colors"
                >
                  <Heart className="w-5 h-5 mr-2" />
                  Register as Donor
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold rounded-lg text-gray-700 bg-white border-2 border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  <Users className="w-5 h-5 mr-2" />
                  Register as Organization
                </Link>
              </div>

              {/* Sign In Link */}
              <div>
                <Link href="/login" className="text-gray-600 hover:text-gray-800 transition-colors font-medium">
                  Already have an account? Sign in <ArrowRight className="inline w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right Column - Pencil Image */}
            <div className="hidden lg:flex items-center justify-center relative">
              <div className="relative w-full scale-[2]">
                <Image
                  src="/pencil.png"
                  alt="Matchbox illustration"
                  width={1200}
                  height={1200}
                  className="w-full h-auto"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-[#f0eee6] pt-2 pb-24">
        <div className="w-full px-16">
          <div className="max-w-[1400px] mx-auto">
            <div className="bg-[#e3dbcc] border border-gray-300 rounded-3xl p-12 relative">
              <div className="grid lg:grid-cols-2 gap-16 items-start">
                {/* Left Column */}
                <div className="flex flex-col">
                  <div className="space-y-3">
                    <h2 className="text-4xl md:text-5xl font-bold text-black leading-tight">
                      How Matchbox Works
                    </h2>
                    <p className="text-lg font-semibold text-gray-700 leading-relaxed max-w-xl">
                      Simple, transparent, and impactful gift-giving that connects caring donors with children in need.
                    </p>
                  </div>

                  {/* Get Started Button */}
                  <div className="mt-auto pt-24">
                    <Link
                      href="/signup"
                      className="inline-flex items-center px-8 py-4 text-base font-semibold rounded-lg text-white bg-black hover:bg-gray-800 transition-colors"
                    >
                      Get Started
                    </Link>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
                    Get started
                  </h3>
                  <div className="space-y-0">
                    {/* Feature Link 1 */}
                    <Link
                      href="/signup"
                      className="group flex items-center justify-between py-6 border-b border-gray-300 hover:border-gray-400 transition-colors"
                    >
                      <span className="text-xl font-medium text-black group-hover:text-gray-600 transition-colors">
                        Browse wishlists and donate to children
                      </span>
                      <ArrowRight className="w-6 h-6 text-black group-hover:text-gray-600 transition-colors" />
                    </Link>

                    {/* Feature Link 2 */}
                    <Link
                      href="/signup"
                      className="group flex items-center justify-between py-6 border-b border-gray-300 hover:border-gray-400 transition-colors"
                    >
                      <span className="text-xl font-medium text-black group-hover:text-gray-600 transition-colors">
                        Manage programs for organizations
                      </span>
                      <ArrowRight className="w-6 h-6 text-black group-hover:text-gray-600 transition-colors" />
                    </Link>

                    {/* Feature Link 3 */}
                    <Link
                      href="/signup"
                      className="group flex items-center justify-between py-6 hover:border-gray-400 transition-colors"
                    >
                      <span className="text-xl font-medium text-black group-hover:text-gray-600 transition-colors">
                        Help those who deserve it most
                      </span>
                      <ArrowRight className="w-6 h-6 text-black group-hover:text-gray-600 transition-colors" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1a1a1a] text-white py-12">
        <div className="container mx-auto px-8">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {/* Brand Column */}
              <div className="md:col-span-1">
                <div className="flex items-center gap-2 mb-3">
                  <Gift className="w-6 h-6 text-[#4B9CD3]" />
                  <span className="text-xl font-bold">Matchbox</span>
                </div>
                <p className="text-sm text-gray-400">
                  Connecting donors with children in need
                </p>
              </div>

              {/* Platform Column */}
              <div>
                <h3 className="text-sm font-semibold mb-3 text-white">Platform</h3>
                <ul className="space-y-2">
                  <li>
                    <Link href="/signup" className="text-sm text-gray-400 hover:text-white transition-colors">
                      For Donors
                    </Link>
                  </li>
                  <li>
                    <Link href="/signup" className="text-sm text-gray-400 hover:text-white transition-colors">
                      For Organizations
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Resources Column */}
              <div>
                <h3 className="text-sm font-semibold mb-3 text-white">Resources</h3>
                <ul className="space-y-2">
                  <li>
                    <Link
                      href="https://devpost.com/submit-to/25566-hacknc-2025/manage/submissions/821964-matchbox/project_details/edit"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      About
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="https://github.com/lexemjoe/matchbox/tree/main"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      GitHub
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Legal Column */}
              <div>
                <h3 className="text-sm font-semibold mb-3 text-white">Legal</h3>
                <ul className="space-y-2">
                  <li>
                    <Link
                      href="https://cdn.lexem.ai/PrivacyPolicy.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="https://cdn.lexem.ai/TermsOfUse.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      Terms of Use
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* Copyright */}
            <div className="mt-12 pt-8 border-t border-gray-800">
              <p className="text-sm text-gray-500">
                &copy; 2025 Matchbox. Making a difference together.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
