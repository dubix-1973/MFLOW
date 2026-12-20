import { useAuthStore } from './auth'

////////////////////////////////////////////////////////////////////////////////
// UPLOADER LOGIC
///////////////////////////////////////////////////////////////////////////////
export function uploadFileApi(endpoint, file, onProgress) 
{
  ////alert("endpoint="+endpoint);

  //alert("uploader api called");
  //return false
  const auth = useAuthStore()

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const url = `${auth.apiBaseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`
    
    //alert("uploader api v4:"+url);

    xhr.open('POST', url)
    // same headers as requestApi, minus Content-Type
    // (the browser sets multipart/form-data + boundary automatically for FormData)
    
    xhr.setRequestHeader('T', auth.user?.token || '')
    xhr.setRequestHeader('Token', auth.user?.token || '')
    xhr.setRequestHeader('X-Token', auth.user?.token || '')
    xhr.setRequestHeader('Mid', String(auth.user?.data?.userID || auth.user?.data?.id || auth.user?.data?.UserID || 0))
    xhr.setRequestHeader('U', String(auth.user?.data?.userID || auth.user?.data?.id || auth.user?.data?.UserID || 0))
 
    xhr.upload.onprogress = (event) => 
      {
        //console.log('onprogress fired:', event.loaded, '/', event.total,'computable:', event.lengthComputable)
        if (event.lengthComputable && onProgress) {
          const pct = Math.round((event.loaded / event.total) * 100)
          onProgress(pct)
        }
    }
 
    xhr.onload = () => {
      let parsedData = null
      try {
        parsedData = JSON.parse(xhr.responseText)
      } catch {
        parsedData = xhr.responseText
      }
 
      resolve({
        data: parsedData,
        ok: xhr.status >= 200 && xhr.status < 300,
        status: xhr.status,
      })
    }
 
    xhr.onerror = () => reject(new Error('Upload failed - network error'))
    xhr.onabort = () => reject(new Error('Upload aborted'))
     const formData = new FormData()
    formData.append('file', file)
     xhr.send(formData)
  })
}

////////////////////////////////////////////////////////////////////////////////
/////////////////
///////////////////////////////////////////////////////////////////////////////


export async function requestApiFile(endpoint) 
{

  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Content-Type': 'application/json',
  }

  const config = {
    method: 'GET',
    headers,
  }  

  const response = await fetch(endpoint,config)
  
  const responseText = await response.text()
  let parsedData = null
  if (responseText) {
    try {
      parsedData = JSON.parse(responseText)
    } catch {
      parsedData = responseText
    }
  }
  return {
    response,
    data: parsedData,
    ok: response.ok,
    status: response.status,
  }  
}

export async function requestApi(endpoint, payload = null, method = 'GET') {
  
  const auth = useAuthStore()
  
  const headers = {
    T: auth.user?.token || '',
    Token: auth.user?.token || '',
    'X-Token': auth.user?.token || '',
    Mid: String(auth.user?.data?.userID || auth.user?.data?.id || auth.user?.data?.UserID || 0),
    U: String(auth.user?.data?.userID || auth.user?.data?.id || auth.user?.data?.UserID || 0),
    'Access-Control-Allow-Origin': '*',
    'Content-Type': 'application/json',
  }

  const config = {
    method: method.toUpperCase(),
    headers,
  }

  if (payload !== null && payload !== undefined && config.method !== 'GET') {
    config.body = JSON.stringify(payload)
  }

  const response = await fetch(`${auth.apiBaseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`, config)
  const responseText = await response.text()

  let parsedData = null
  if (responseText) {
    try {
      parsedData = JSON.parse(responseText)
    } catch {
      parsedData = responseText
    }
  }

  return {
    response,
    data: parsedData,
    ok: response.ok,
    status: response.status,
  }
}
