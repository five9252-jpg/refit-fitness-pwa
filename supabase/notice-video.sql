-- Keep the notice bucket private and its 10MB limit; add supported video containers.
update storage.buckets
set allowed_mime_types=array(select distinct unnest(allowed_mime_types || array['video/mp4','video/webm','video/quicktime']))
where id='trainer-notice-files' and public=false and allowed_mime_types is not null;

