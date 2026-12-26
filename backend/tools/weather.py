import requests

def get_weather(city: str):
    """City ka asli temperature real API se laata hai"""
    try:
        geo = requests.get(
            "https://geocoding-api.open-meteo.com/v1/search",
            params={"name": city, "count": 1},
            timeout=10
        ).json()

        if not geo.get("results"):
            return f"Error: {city} city mili nahi"

        lat = geo["results"][0]["latitude"]
        lon = geo["results"][0]["longitude"]

        data = requests.get(
            "https://api.open-meteo.com/v1/forecast",
            params={"latitude": lat, "longitude": lon, "current": "temperature_2m"},
            timeout=10
        ).json()

        temp = data["current"]["temperature_2m"]
        return f"{city} me abhi {temp} degree hai"

    except Exception as e:
        return f"Error: Mausam API fail - {e}"