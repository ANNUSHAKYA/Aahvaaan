'use client';

import React, { useEffect, useRef } from 'react';
import { MapPin, ExternalLink } from 'lucide-react';

/**
 * Venue text input enhanced with Google Places Autocomplete when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
 * is configured, falling back gracefully to standard input + auto-generated Google Maps search link.
 */
export default function VenueAutocompleteInput({
  venueName = '',
  venueAddress = '',
  city = '',
  placeId = '',
  mapsUrl = '',
  onChangeVenue,
}) {
  const inputRef = useRef(null);
  const autocompleteRef = useRef(null);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    if (!apiKey || !inputRef.current || typeof window === 'undefined') return undefined;

    let cancelled = false;

    const initPlaces = () => {
      if (cancelled || !window.google?.maps?.places || !inputRef.current) return;
      if (autocompleteRef.current) return;

      const autocomplete = new window.google.maps.places.Autocomplete(inputRef.current, {
        fields: ['place_id', 'name', 'formatted_address'],
        types: ['establishment', 'geocode'],
      });
      autocompleteRef.current = autocomplete;

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (!place) return;
        const name = place.name || inputRef.current?.value || '';
        const addr = place.formatted_address || '';
        const pid = place.place_id || '';
        const generatedUrl = pid
          ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name || addr)}&query_place_id=${encodeURIComponent(pid)}`
          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([name, addr].filter(Boolean).join(', '))}`;

        onChangeVenue({
          venue_name: name,
          venue_address: addr || venueAddress,
          place_id: pid,
          maps_url: generatedUrl,
        });
      });
    };

    if (window.google?.maps?.places) {
      initPlaces();
      return () => {
        cancelled = true;
      };
    }

    const existingScript = document.querySelector('script[data-aahvaaan-gmaps="1"]');
    if (existingScript) {
      existingScript.addEventListener('load', initPlaces, { once: true });
      return () => {
        cancelled = true;
      };
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.setAttribute('data-aahvaaan-gmaps', '1');
    script.onload = initPlaces;
    document.head.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  const handleAutoMapUrl = () => {
    const query = [venueName, venueAddress, city].filter(Boolean).join(', ');
    if (!query) return;
    const generated = placeId
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}&query_place_id=${encodeURIComponent(placeId)}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
    onChangeVenue({ maps_url: generated });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-stone-600">
            Venue name {apiKey ? '(Google Places search)' : ''}
          </span>
          {placeId && (
            <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
              <MapPin className="h-2.5 w-2.5" /> Place ID saved
            </span>
          )}
        </div>
        <input
          ref={inputRef}
          type="text"
          maxLength={150}
          value={venueName}
          onChange={(e) => onChangeVenue({ venue_name: e.target.value })}
          placeholder="Search or enter venue, e.g. Rambagh Palace"
          className="rounded-sm border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none focus:ring-1 focus:ring-[#0E4D4F]"
        />
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-xs font-medium text-stone-600">Full address</span>
        <input
          type="text"
          maxLength={300}
          value={venueAddress}
          onChange={(e) => onChangeVenue({ venue_address: e.target.value })}
          placeholder="Street address, landmark, pin code"
          className="rounded-sm border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none focus:ring-1 focus:ring-[#0E4D4F]"
        />
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-stone-600">Google Maps URL</span>
          <button
            type="button"
            onClick={handleAutoMapUrl}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0E4D4F] hover:underline"
          >
            <ExternalLink className="h-3 w-3" /> Auto-build Maps link
          </button>
        </div>
        <input
          type="url"
          value={mapsUrl}
          onChange={(e) => onChangeVenue({ maps_url: e.target.value })}
          placeholder="https://www.google.com/maps/search/?api=1&query=..."
          className="rounded-sm border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-[#0E4D4F] focus:outline-none focus:ring-1 focus:ring-[#0E4D4F]"
        />
      </div>
    </div>
  );
}
