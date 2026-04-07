# Custom Street View

This is a dead simple webapp to scratch a personal itch, started with
code generated from Claude AI. The general idea is to have a much more
basic version of maps street view, which I can run locally and add
my personal photos from things like going for walks in places not covered
by mainstream map street view. At some point this could be extended to
be capable of being hosted somewhere (currently localhost and ports are
hardcoded, which Claude probably correctly chose to make ease of local
running in the first instance). Once hosted publically, street view style 
photos can be shared.

# Quick start

In `CustomStreetView.Api`:

    dotnet run


In `street-view-frontend`:

    npm run dev