// Live cameras, in the order their cities reach midnight. Every link goes to the camera operator's own page.
// To swap a camera, change its url and by. yt adds a YouTube camera for the same place, and ch is the YouTube channel that runs it. tz must be an IANA time zone name.
// hls: 'https://.../stream.m3u8' plays an HLS stream on the public website. Only use streams whose owner allows it.
window.CAMS = [
  { city: 'Sydney', view: 'Harbour Bridge', tz: 'Australia/Sydney', by: 'SkylineWebcams', url: 'https://www.skylinewebcams.com/webcam/australia/new-south-wales/sydney/harbour-bridge.html', yt: 'https://www.youtube.com/watch?v=5uZa3-RMFos', ch: 'WebcamSydney' },
  { city: 'Tokyo', view: 'Streets of Shibuya', tz: 'Asia/Tokyo', by: 'SkylineWebcams', url: 'https://www.skylinewebcams.com/en/webcam/japan/kanto/tokyo/streets-of-shibuya.html', yt: 'https://www.youtube.com/watch?v=dfVK7ld38Ys', ch: 'FNN Prime Online' },
  { city: 'Dubai', view: 'City panorama', tz: 'Asia/Dubai', by: 'SkylineWebcams', url: 'https://www.skylinewebcams.com/en/webcam/united-arab-emirates/dubai/dubai/dubai.html' },
  { city: 'Paris', view: 'Eiffel Tower', tz: 'Europe/Paris', by: 'SkylineWebcams', url: 'https://www.skylinewebcams.com/webcam/france/ile-de-france/paris/tour-eiffel.html' },
  { city: 'London', view: 'London Eye and the Thames', tz: 'Europe/London', by: 'SkylineWebcams', url: 'https://www.skylinewebcams.com/en/webcam/united-kingdom/england/london/london-eye.html' },
  { city: 'London', view: 'London Bridge', tz: 'Europe/London', by: 'YouTube', url: 'https://www.youtube.com/watch?v=P-NlDyi02LM', ch: 'Beach Life Cams' },
  { city: 'London', view: 'Tower Bridge', tz: 'Europe/London', by: 'YouTube', url: 'https://www.youtube.com/watch?v=83sCcioKwWk', ch: 'Beach Life Cams' },
  { city: 'Rio de Janeiro', view: 'Copacabana beach', tz: 'America/Sao_Paulo', by: 'EarthCam', url: 'https://www.earthcam.com/brazil/riodejaneiro/' },
  { city: 'New York', view: 'Times Square', tz: 'America/New_York', by: 'EarthCam', url: 'https://www.earthcam.com/usa/newyork/timessquare/', yt: 'https://www.youtube.com/watch?v=ZxCeWQ3Lcig', ch: 'EarthCam' },
  { city: 'New York', view: 'Times Square South', tz: 'America/New_York', by: 'YouTube', url: 'https://www.youtube.com/watch?v=h8DWphcqP6E', ch: 'EarthCam' },
  { city: 'New York', view: 'Herald Square', tz: 'America/New_York', by: 'YouTube', url: 'https://www.youtube.com/watch?v=hWcg3CuCEYA', ch: 'EarthCam' },
  { city: 'New Orleans', view: 'Street view', tz: 'America/Chicago', by: 'YouTube', url: 'https://www.youtube.com/watch?v=xqdukYhcGEU', ch: 'EarthCam' },
  { city: 'Las Vegas', view: 'City skyline', tz: 'America/Los_Angeles', by: 'EarthCam', url: 'https://www.earthcam.com/usa/nevada/lasvegas/skyline/' },
  { city: 'Los Angeles', view: 'Downtown skyline', tz: 'America/Los_Angeles', by: 'YouTube', url: 'https://www.youtube.com/watch?v=5OQkDgsIhHk', ch: 'FaireFilm' },
  { city: 'Maui', view: 'Kaanapali Beach', tz: 'Pacific/Honolulu', by: 'YouTube', url: 'https://www.youtube.com/watch?v=HuYWHvFWais', ch: 'Ozolio Plus' },
];
