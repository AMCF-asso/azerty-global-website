const FILES = {
  'AZERTY_Global_Windows.zip': {
    key: 'AZERTY_Global_Windows.zip',
    name: 'AZERTY_Global_Windows.zip',
    contentType: 'application/zip',
    sha256: 'B8334FEA205B0FDBDAEFD916413E493254C20D8CAE4E12D7C70C670E8EB6B87E',
    expectedSize: 2777269,
    expectedEtag: '"9976b8a090c50390566173d293f6615e"'
  },
  // Disposition 2026.1 under a versioned name: the 2026 key above stays served.
  'AZERTY_Global_Windows_2026.1.zip': {
    key: 'AZERTY_Global_Windows_2026.1.zip',
    name: 'AZERTY_Global_Windows_2026.1.zip',
    contentType: 'application/zip',
    sha256: 'E78CEA0F56BD233E18273450849443F1EBC8BFF6A5971CE500A5CFF1F423BFE3',
    expectedSize: 2776591,
    expectedEtag: '"4d7062a42f567d05c3b32b3937c41487"'
  },
  'AZERTY_Global_macOS.zip': {
    key: 'AZERTY_Global_macOS.zip',
    name: 'AZERTY_Global_macOS.zip',
    contentType: 'application/zip',
    sha256: 'E67058BB3016C0457D415EE75DF6880F36D74A301C27CABF4777D688D6C9A0F6',
    expectedSize: 1564877,
    expectedEtag: '"d54e764b563c5b914a16785b16e176d9"'
  },
  // Disposition 2026.1 under a versioned name: the 2026 key above stays served.
  'AZERTY_Global_macOS_2026.1.zip': {
    key: 'AZERTY_Global_macOS_2026.1.zip',
    name: 'AZERTY_Global_macOS_2026.1.zip',
    contentType: 'application/zip',
    sha256: '7DFF0B84326BB187CD0F96EFAC1F50BD5227F126ECF95E0BECAB5BB95C701655',
    expectedSize: 1564558,
    expectedEtag: '"ad1fe95e4c1e4b2c3dfe58d15d39cfec"'
  },
  'AZERTY_Global_Linux.zip': {
    key: 'AZERTY_Global_Linux.zip',
    name: 'AZERTY_Global_Linux.zip',
    contentType: 'application/zip',
    sha256: 'AEAC603A9CFD8EB55103A0351EB0D9D7EB964F81A9576E7198B25421FA753426',
    expectedSize: 2332632,
    expectedEtag: '"5859df4e02d59be6e5e5c8dc56409f59"'
  },
  // Disposition 2026.1 under a versioned name: the 2026 key above stays served.
  'AZERTY_Global_Linux_2026.1.zip': {
    key: 'AZERTY_Global_Linux_2026.1.zip',
    name: 'AZERTY_Global_Linux_2026.1.zip',
    contentType: 'application/zip',
    sha256: '4034DE16433C04968783EB430680EA06613AE87C1E77C237021DEB8409EC20DD',
    expectedSize: 2332098,
    expectedEtag: '"f7fe55aa5f195170ab2f8d31bbe60536"'
  },
  'AZERTY_Global_Entreprise.zip': {
    key: 'AZERTY_Global_Entreprise.zip',
    name: 'AZERTY_Global_Entreprise.zip',
    contentType: 'application/zip',
    sha256: 'D5942F0A25B976872A4C16A2ED39C5EAA1B356095D28BD373B47DECEF8A0AF82',
    expectedSize: 9555549,
    expectedEtag: '"2073f12f829876c272e2b2f85691b945"'
  },
  'AZERTY_Global_1.1.0.msixbundle': {
    key: 'AZERTY_Global_1.1.0.msixbundle',
    name: 'AZERTY_Global_1.1.0.msixbundle',
    contentType: 'application/msixbundle',
    sha256: '79A9C9C80CE9441272961DA20CEC3206307D26CD9BBF23AB57F9D7BE8BF6530E',
    expectedSize: 12923344,
    expectedEtag: '"1843b26c824dd69e7e7775964def330e"'
  },
  'AZERTY_Global_1.3.0.msixbundle': {
    key: 'AZERTY_Global_1.3.0.msixbundle',
    name: 'AZERTY_Global_1.3.0.msixbundle',
    contentType: 'application/msixbundle',
    sha256: 'B68A9CF72DB0C0D75DD3882965BE142B00342CFF7988C457B01CEFE49A5A79BE',
    expectedSize: 7769015,
    expectedEtag: '"ed2775f67f7db740e90fd9139598e057"'
  },
  'AZERTY_Global_1.3.1.msixbundle': {
    key: 'AZERTY_Global_1.3.1.msixbundle',
    name: 'AZERTY_Global_1.3.1.msixbundle',
    contentType: 'application/msixbundle',
    sha256: '6B099143F771D6D97F44C6D482830E4F56A707717F4537386506DD680506EBD6',
    expectedSize: 7818066,
    expectedEtag: '"52e973171221180f9c197a4d749b72d1"'
  },
  'AZERTY_Global.msixbundle': {
    key: 'AZERTY_Global.msixbundle',
    name: 'AZERTY_Global.msixbundle',
    contentType: 'application/msixbundle',
    sha256: '6B099143F771D6D97F44C6D482830E4F56A707717F4537386506DD680506EBD6',
    expectedSize: 7818066,
    expectedEtag: '"52e973171221180f9c197a4d749b72d1"'
  },
  'AZERTY_Global.appinstaller': {
    key: 'AZERTY_Global.appinstaller',
    name: 'AZERTY_Global.appinstaller',
    contentType: 'application/appinstaller',
    sha256: '80E496023FA444F81DC64A2D80C2F8D18031E08C79B2FF3305F8C2E55C093395',
    expectedSize: 670,
    expectedEtag: '"84f659c378971d18994d82112393e5ce"'
  }
};

// These public filenames are stable across releases, not immutable URLs.
const CACHE_CONTROL = 'public, max-age=300, s-maxage=86400';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', {
        status: 405,
        headers: {
          Allow: 'GET, HEAD'
        }
      });
    }

    if (url.pathname === '/' || url.pathname === '') {
      return Response.redirect('https://azerty.global/download', 302);
    }

    let requested;
    try {
      requested = decodeURIComponent(url.pathname.slice(1));
    } catch {
      return errorResponse('Bad Request', 400, request.method);
    }

    if (requested.endsWith('.sha256')) {
      const name = requested.slice(0, -'.sha256'.length);
      if (Object.hasOwn(FILES, name)) {
        const file = FILES[name];
        return textResponse(`${file.sha256}  ${file.name}\n`, request.method);
      }
    }

    if (!Object.hasOwn(FILES, requested)) {
      return errorResponse('Not Found', 404, request.method);
    }
    const file = FILES[requested];

    // Tracking parameters must not create a separate cached binary per visitor.
    // A new approved SHA also isolates a new release from the previous cache.
    const cacheKey = new Request(`https://download.azerty.global/${file.name}?sha256=${file.sha256}`);
    const cache = globalThis.caches?.default;
    try {
      const cached = await cache?.match(cacheKey);
      if (cached) {
        logDownload(request, file, 'hit');
        if (request.method === 'HEAD') await cached.body?.cancel();
        return new Response(request.method === 'HEAD' ? null : cached.body, cached);
      }
    } catch {
      // Cache availability is an optimization, never a download dependency.
    }

    let response = await readDownload(env, file, request.method);
    if (cache && request.method === 'GET' && response.ok) {
      // Consume the R2 stream into the edge cache before opening the client
      // stream. Never tee/clone a binary: a slow client could otherwise queue
      // an entire file in this isolate while the cache consumes its copy.
      try {
        await cache.put(cacheKey, response);
        const cached = await cache.match(cacheKey);
        if (cached) {
          logDownload(request, file, 'miss');
          return cached;
        }
      } catch {
        // A consumed stream cannot be reused after a failed cache write/read.
      }
      if (!response.bodyUsed) await response.body?.cancel();
      response = await readDownload(env, file, request.method);
    }
    if (response.ok) logDownload(request, file, 'miss');
    return response;
  }
};

async function readDownload(env, file, method) {
    let object;
    try {
      object = method === 'HEAD'
        ? await env.DOWNLOADS.head(file.key)
        : await env.DOWNLOADS.get(file.key);
    } catch {
      console.error(JSON.stringify({ event: 'download_storage_error', file: file.name }));
      return errorResponse('File temporarily unavailable', 503, method);
    }
    // ETags pin the R2 objects whose complete SHA-256 was verified before release.
    // This checks object identity, not a fresh SHA-256 of every streamed response.
    if (!object || object.size !== file.expectedSize || object.httpEtag !== file.expectedEtag) {
      if (object?.body) await object.body.cancel();
      console.error(JSON.stringify({ event: 'download_integrity_error', file: file.name }));
      return errorResponse('File temporarily unavailable', 503, method);
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('Content-Type', file.contentType);
    headers.set('Content-Disposition', `attachment; filename="${file.name}"`);
    headers.set('Cache-Control', CACHE_CONTROL);
    headers.set('ETag', object.httpEtag);
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Strict-Transport-Security', 'max-age=31536000');
    headers.set('Referrer-Policy', 'no-referrer');
    headers.set('X-AZERTY-Global-SHA256', file.sha256);
    headers.set('Content-Length', String(object.size));

    return new Response(method === 'HEAD' ? null : object.body, {
      status: 200,
      headers
    });
}

function textResponse(body, method) {
  return new Response(method === 'HEAD' ? null : body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': CACHE_CONTROL,
      'X-Content-Type-Options': 'nosniff'
    }
  });
}

function logDownload(request, file, cache) {
  console.log(JSON.stringify({
    event: request.method === 'HEAD' ? 'download_head' : 'download',
    file: file.name,
    size: file.expectedSize,
    country: request.cf && request.cf.country ? request.cf.country : null,
    colo: request.cf && request.cf.colo ? request.cf.colo : null,
    cache
  }));
}

function errorResponse(message, status, method) {
  const headers = {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  };
  if (status === 503) headers['Retry-After'] = '300';
  return new Response(method === 'HEAD' ? null : message, { status, headers });
}
