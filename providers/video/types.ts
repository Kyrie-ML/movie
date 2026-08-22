export interface CreateUploadInput{videoAssetId:string;filename:string;fileSize:number;corsOrigin:string}
export interface UploadSession{id:string;uploadUrl:string;expiresAt:string;resumable:boolean}
export interface ProviderAsset{id:string;status:"DRAFT"|"UPLOADING"|"PROCESSING"|"READY"|"FAILED";durationSeconds?:number;maxResolution?:string;playbackId?:string}
export interface PlaybackContext{playbackId:string;viewerId:string;sessionId:string;maxResolution:string;expiresInSeconds:number}
export interface PlaybackAuthorization{playbackUrl:string;expiresAt:string;token:string}
export interface VideoProvider{createUploadSession(input:CreateUploadInput):Promise<UploadSession>;getAsset(assetId:string):Promise<ProviderAsset>;createPlaybackAuthorization(context:PlaybackContext):Promise<PlaybackAuthorization>;deleteAsset(assetId:string):Promise<void>}
