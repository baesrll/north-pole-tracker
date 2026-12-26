// Live cameras, in the order their cities reach midnight. Every link goes to the camera operator's own page.
// To swap a camera, change its url and by. tz must be an IANA time zone name.
window.CAMS = [
  { city: 'Sydney', view: 'Harbour Bridge', tz: 'Australia/Sydney', by: 'SkylineWebcams', url: 'https://www.skylinewebcams.com/webcam/australia/new-south-wales/sydney/harbour-bridge.html' },
  { city: 'Tokyo', view: 'Streets of Shibuya', tz: 'Asia/Tokyo', by: 'SkylineWebcams', url: 'https://www.skylinewebcams.com/en/webcam/japan/kanto/tokyo/streets-of-shibuya.html' },
  { city: 'Dubai', view: 'City panorama', tz: 'Asia/Dubai', by: 'SkylineWebcams', url: 'https://www.skylinewebcams.com/en/webcam/united-arab-emirates/dubai/dubai/dubai.html' },
  { city: 'Paris', view: 'Eiffel Tower', tz: 'Europe/Paris', by: 'SkylineWebcams', url: 'https://www.skylinewebcams.com/webcam/france/ile-de-france/paris/tour-eiffel.html' },
  { city: 'London', view: 'London Eye and the Thames', tz: 'Europe/London', by: 'SkylineWebcams', url: 'https://www.skylinewebcams.com/en/webcam/united-kingdom/england/london/london-eye.html' },
  { city: 'Rio de Janeiro', view: 'Copacabana beach', tz: 'America/Sao_Paulo', by: 'EarthCam', url: 'https://www.earthcam.com/brazil/riodejaneiro/' },
  { city: 'New York', view: 'Times Square', tz: 'America/New_York', by: 'EarthCam', url: 'https://www.earthcam.com/usa/newyork/timessquare/' },
  { city: 'Las Vegas', view: 'City skyline', tz: 'America/Los_Angeles', by: 'EarthCam', url: 'https://www.earthcam.com/usa/nevada/lasvegas/skyline/' },
];
