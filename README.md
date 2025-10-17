# Pinterest Video Downloader

A fast, free, and secure Pinterest video downloader web application. Download Pinterest videos without requiring an API key or registration.

## Features

- ✨ **No API Key Required** - Works without any authentication
- 🚀 **Fast & Free** - Download videos instantly at no cost
- 🔒 **Secure & Private** - No data stored on servers, client-side processing
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🎯 **High Quality** - Download videos in their original quality
- 🌙 **Dark Mode Support** - Automatic dark/light theme switching

## Supported URLs

- `https://pinterest.com/pin/123456789`
- `https://www.pinterest.com/pin/123456789`
- `https://pin.it/abc123`

## How to Use

1. **Copy Pinterest URL** - Go to Pinterest and copy the video pin URL
2. **Paste & Analyze** - Paste the URL in the input field and click "Get Video"
3. **Download Video** - Click the download button to save the video to your device

## Run Locally

**Prerequisites:** Node.js (version 16 or higher)

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd pinterest-video-downloader
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:5173`

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Technology Stack

- **React 19** - Modern React with latest features
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework

## Browser Support

- Chrome/Chromium 88+
- Firefox 85+
- Safari 14+
- Edge 88+

## Limitations

- Only works with publicly available Pinterest videos
- Cannot download private or restricted content
- Requires internet connection for video analysis
- Some videos may have CORS restrictions

## Privacy & Legal

- This tool respects Pinterest's terms of service
- Only download videos you have permission to use
- No user data is collected or stored
- Videos are processed client-side for privacy

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the [MIT License](LICENSE).

## Disclaimer

This tool is not affiliated with Pinterest, Inc. Please respect copyright laws and only download videos you have permission to use.