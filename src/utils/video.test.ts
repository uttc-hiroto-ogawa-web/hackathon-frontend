import { MAX_VIDEO_BYTES, validateVideoBasic } from "./video";

describe("validateVideoBasic", () => {
  it("MP4・MOV・WebMで50MB以下なら通る", () => {
    expect(validateVideoBasic({ type: "video/mp4", size: 1000 })).toBeUndefined();
    expect(validateVideoBasic({ type: "video/quicktime", size: MAX_VIDEO_BYTES })).toBeUndefined();
    expect(validateVideoBasic({ type: "video/webm", size: 1 })).toBeUndefined();
  });
  it("形式・サイズの不正を検出する", () => {
    expect(validateVideoBasic({ type: "application/x-msdownload", size: 1000 })).toBeDefined();
    expect(validateVideoBasic({ type: "text/html", size: 1000 })).toBeDefined();
    expect(validateVideoBasic({ type: "video/mp4", size: 0 })).toBeDefined();
    expect(validateVideoBasic({ type: "video/mp4", size: MAX_VIDEO_BYTES + 1 })).toBeDefined();
  });
});
