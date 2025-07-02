async function getProfile(accessToken) {
  let accessToken = localStorage.getItem('access_token');
//bunun allahını sikeyim
  const response = await fetch('https://api.spotify.com/v1/me', {
    headers: {
      Authorization: 'Bearer ' + accessToken
    }
  });

  const data = await response.json();
}