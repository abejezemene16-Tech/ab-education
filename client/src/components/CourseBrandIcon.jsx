export default function CourseBrandIcon({
  categoryName = '',
  title = '',
  size = 'md',
  className = '',
}) {
  const text = `${categoryName} ${title}`.toLowerCase();

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-11 h-11',
    lg: 'w-13 h-13',
  };

  const boxClass = `${sizeClasses[size] || sizeClasses.md} rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shrink-0 p-1.5 ${className}`;

  // 1. JavaScript
  if (text.includes('javascript')) {
    return (
      <div className={boxClass} title="JavaScript">
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="8" fill="#FACC15" />
          <text
            x="25"
            y="34"
            textAnchor="middle"
            fill="#0F172A"
            fontSize="20"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            JS
          </text>
        </svg>
      </div>
    );
  }

  // 2. React (Web React, excluding React Native)
  if (text.includes('react') && !text.includes('native')) {
    return (
      <div className={boxClass} title="React">
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <circle cx="24" cy="24" r="4.2" fill="#0284C7" />
          <ellipse
            cx="24"
            cy="24"
            rx="18"
            ry="7.2"
            fill="none"
            stroke="#0284C7"
            strokeWidth="2.8"
          />
          <ellipse
            cx="24"
            cy="24"
            rx="18"
            ry="7.2"
            fill="none"
            stroke="#0284C7"
            strokeWidth="2.8"
            transform="rotate(60 24 24)"
          />
          <ellipse
            cx="24"
            cy="24"
            rx="18"
            ry="7.2"
            fill="none"
            stroke="#0284C7"
            strokeWidth="2.8"
            transform="rotate(120 24 24)"
          />
        </svg>
      </div>
    );
  }

  // 3. Python
  if (text.includes('python')) {
    return (
      <div className={boxClass} title="Python">
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <path
            d="M23.8 6C16.2 6 16.8 9.3 16.8 9.3V13.8H24.2V15.2H13.5C13.5 15.2 8 14.6 8 22.8C8 31 12.8 30.6 12.8 30.6H15.8V26.4C15.8 26.4 15.6 21.8 20.4 21.8H27.8C27.8 21.8 31.8 21.9 31.8 18V10.6C31.8 10.6 32.5 6 23.8 6Z"
            fill="#2563EB"
          />
          <circle cx="20.2" cy="10.2" r="1.6" fill="#FFFFFF" />
          <path
            d="M24.2 42C31.8 42 31.2 38.7 31.2 38.7V34.2H23.8V32.8H34.5C34.5 32.8 40 33.4 40 25.2C40 17 35.2 17.4 35.2 17.4H32.2V21.6C32.2 21.6 32.4 26.2 27.6 26.2H20.2C20.2 26.2 16.2 26.1 16.2 30V37.4C16.2 37.4 15.5 42 24.2 42Z"
            fill="#FACC15"
          />
          <circle cx="27.8" cy="37.8" r="1.6" fill="#0F172A" />
        </svg>
      </div>
    );
  }

  // 4. Database & SQL / MySQL
  if (text.includes('sql') || text.includes('database') || text.includes('mysql')) {
    return (
      <div className={boxClass} title="Database & SQL">
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <ellipse cx="24" cy="12" rx="15" ry="6" fill="#3B82F6" />
          <path
            d="M9 12V22C9 25.3 15.7 28 24 28C32.3 28 39 25.3 39 22V12C39 15.3 32.3 18 24 18C15.7 18 9 15.3 9 12Z"
            fill="#2563EB"
          />
          <path
            d="M9 22V34C9 37.3 15.7 40 24 40C32.3 40 39 37.3 39 34V22C39 25.3 32.3 28 24 28C15.7 28 9 25.3 9 22Z"
            fill="#1D4ED8"
          />
          <ellipse cx="24" cy="12" rx="15" ry="6" fill="none" stroke="#93C5FD" strokeWidth="1.5" />
        </svg>
      </div>
    );
  }

  // 5. Git & GitHub
  if (text.includes('git')) {
    return (
      <div className={boxClass} title="Git & GitHub">
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <rect
            x="10"
            y="10"
            width="28"
            height="28"
            rx="6"
            transform="rotate(45 24 24)"
            fill="#F05032"
          />
          <line x1="20" y1="15" x2="20" y2="33" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <path d="M20 19L29 26" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <circle cx="20" cy="17" r="3" fill="#FFFFFF" />
          <circle cx="20" cy="31" r="3" fill="#FFFFFF" />
          <circle cx="29" cy="26" r="3" fill="#FFFFFF" />
        </svg>
      </div>
    );
  }

  // 6. Node.js & Backend
  if (text.includes('node') || text.includes('backend') || text.includes('express')) {
    return (
      <div className={boxClass} title="Node.js & Backend">
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <polygon points="24,4 41,14 41,34 24,44 7,34 7,14" fill="#16A34A" />
          <text
            x="24"
            y="29"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="14"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            JS
          </text>
        </svg>
      </div>
    );
  }

  // 7. HTML & CSS (Combined or HTML)
  if (text.includes('html')) {
    return (
      <div className={boxClass} title="HTML & CSS">
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <polygon points="8,6 40,6 37,37 24,42 11,37" fill="#E34F26" />
          <polygon points="24,9 37,9 34.5,35 24,38.5" fill="#F06529" />
          <text
            x="24"
            y="30"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="19"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            5
          </text>
        </svg>
      </div>
    );
  }

  // 8. CSS Only
  if (text.includes('css')) {
    return (
      <div className={boxClass} title="CSS3">
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <polygon points="8,6 40,6 37,37 24,42 11,37" fill="#2563EB" />
          <polygon points="24,9 37,9 34.5,35 24,38.5" fill="#3B82F6" />
          <text
            x="24"
            y="30"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="19"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            3
          </text>
        </svg>
      </div>
    );
  }

  // 9. Mobile App Development
  if (text.includes('mobile') || text.includes('flutter') || text.includes('native') || text.includes('android')) {
    return (
      <div className={boxClass} title="Mobile App Development">
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <rect x="13" y="4" width="22" height="40" rx="5" fill="#2563EB" />
          <rect x="16" y="9" width="16" height="27" rx="2" fill="#FFFFFF" />
          <path
            d="M21 19L18 22.5L21 26M27 19L30 22.5L27 26"
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="40" r="1.8" fill="#FACC15" />
        </svg>
      </div>
    );
  }

  // 10. AI & Machine Learning
  if (text.includes('ai') || text.includes('machine') || text.includes('deep learning')) {
    return (
      <div className={boxClass} title="AI & Machine Learning">
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <rect x="10" y="10" width="28" height="28" rx="7" fill="#1E3A8A" />
          <line x1="18" y1="4" x2="18" y2="10" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          <line x1="30" y1="4" x2="30" y2="10" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          <line x1="18" y1="38" x2="18" y2="44" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          <line x1="30" y1="38" x2="30" y2="44" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          <line x1="4" y1="18" x2="10" y2="18" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          <line x1="4" y1="30" x2="10" y2="30" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          <line x1="38" y1="18" x2="44" y2="18" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          <line x1="38" y1="30" x2="44" y2="30" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          <text
            x="24"
            y="29"
            textAnchor="middle"
            fill="#FACC15"
            fontSize="15"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            AI
          </text>
        </svg>
      </div>
    );
  }

  // 11. Java
  if (text.includes('java')) {
    return (
      <div className={boxClass} title="Java">
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <path d="M12 20H32V30C32 34.4 28.4 38 24 38H20C15.6 38 12 34.4 12 30V20Z" fill="#2563EB" />
          <path d="M32 22H35C37.2 22 39 23.8 39 26C39 28.2 37.2 30 35 30H32" fill="none" stroke="#2563EB" strokeWidth="3" />
          <path d="M19 15C19 12 22 12 22 9M25 15C25 12 28 12 28 9" fill="none" stroke="#EA580C" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="10" y1="42" x2="34" y2="42" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  // 12. C#
  if (text.includes('c#') || text.includes('csharp')) {
    return (
      <div className={boxClass} title="C#">
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <polygon points="24,4 41,14 41,34 24,44 7,34 7,14" fill="#2563EB" />
          <text
            x="24"
            y="29"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="15"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            C#
          </text>
        </svg>
      </div>
    );
  }

  // 13. C++
  if (text.includes('c++')) {
    return (
      <div className={boxClass} title="C++">
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <polygon points="24,4 41,14 41,34 24,44 7,34 7,14" fill="#1D4ED8" />
          <text
            x="24"
            y="29"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="13"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            C++
          </text>
        </svg>
      </div>
    );
  }

  // 14. PHP
  if (text.includes('php')) {
    return (
      <div className={boxClass} title="PHP">
        <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
          <ellipse cx="24" cy="24" rx="20" ry="13" fill="#4F46E5" />
          <text
            x="24"
            y="28"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="13"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            PHP
          </text>
        </svg>
      </div>
    );
  }

  // Fallback Bold Code Icon
  return (
    <div className={boxClass} title={categoryName || title || 'Course'}>
      <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
        <rect x="4" y="4" width="40" height="40" rx="10" fill="#2563EB" />
        <path
          d="M19 17L12 24L19 31M29 17L36 24L29 31M26 14L22 34"
          fill="none"
          stroke="#FACC15"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}