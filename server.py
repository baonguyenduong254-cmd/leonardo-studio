# -*- coding: utf-8 -*-
from __future__ import print_function, unicode_literals

import base64
import io
import json
import mimetypes
import os
import random
import re
import subprocess
import sys
import time
import uuid

try:
    from http.server import BaseHTTPRequestHandler, HTTPServer
    from socketserver import ThreadingMixIn
    from urllib.error import HTTPError
    from urllib.parse import parse_qs, unquote, urlparse
    from urllib.request import Request, urlopen
except ImportError:
    from BaseHTTPServer import BaseHTTPRequestHandler, HTTPServer
    from SocketServer import ThreadingMixIn
    from urllib import unquote
    from urllib2 import HTTPError, Request, urlopen
    from urlparse import parse_qs, urlparse


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PUBLIC_DIR = os.path.join(BASE_DIR, "public")
DATA_DIR = os.path.join(BASE_DIR, "data")
UPLOADS_DIR = os.path.join(DATA_DIR, "uploads")
STATE_FILE = os.path.join(DATA_DIR, "studio.json")
POSE_CATALOG_FILE = os.path.join(DATA_DIR, "pose_catalog.json")
OUTFIT_CATALOG_FILE = os.path.join(DATA_DIR, "outfit_catalog.json")
PORTRAIT_CATALOG_FILE = os.path.join(DATA_DIR, "portrait_catalog.json")
POSE_GALLERY_URL = "https://ai-pose-gallery.pages.dev/"
ANHAO_BASE = "https://ai-pose-gallery.anhao.app/"

HAIR_MAP = {
    "\u77ed\u53d1": ("short", "Short Hair"),
    "\u4e2d\u957f\u53d1": ("medium", "Medium Hair"),
    "\u4e2d\u53d1": ("medium", "Medium Hair"),
    "\u957f\u53d1": ("long", "Long Hair"),
    "\u624e\u53d1": ("updo", "Updo / Tied"),
    "\u76d8\u53d1": ("updo", "Updo / Tied"),
}

OUTFIT_DATASETS = [
    ("fashion", "Fashion", "data/costume-zh.json"),
    ("anime", "Anime", "data/costume-anime-zh.json"),
    ("gia", "GIA Anime", "data/costume-gia-anime-zh.json"),
    ("shisei", "Shisei", "data/costume-shisei-zh.json"),
]

GLAMOUR_HINTS = (
    "bikini",
    "swimsuit",
    "lingerie",
    "sexy",
    "bodysuit",
    "bunny",
    "underwear",
    "bra",
    "panties",
    "micro",
    "sheer",
    "\u6cf3",
    "\u5185\u8863",
    "\u6027\u611f",
    "\u6bd4\u57fa\u5c3c",
    "\u60c5\u8da3",
    "\u5154\u5973\u90ce",
    "\u540a\u5e26",
)

LINE_MAP = {
    "\u5168\u8eab1\u4eba\u30fb\u30bb\u30af\u30b7\u30fc\u7cfb": ("glamour", "Full Body · Glamour"),
    "\u5168\u8eab1\u4eba\u30fb\u6a19\u6e96\u7cfb": ("standard", "Full Body · Standard"),
    "\u4e0a\u534a\u8eab1\u4eba": ("upper", "Upper Body"),
    "2\u4eba\u7d61\u307f": ("duo", "2 Characters"),
}

CAT_MAP = {
    "\u7acb\u3061": "Standing",
    "\u5ea7\u308a": "Sitting",
    "\u5bdd": "Lying",
    "\u3057\u3083\u304c\u307f": "Crouching",
    "\u52d5\u304d": "Action",
    "\u58c1": "Leaning",
    "\u632f\u308a\u8fd4\u308a": "Looking Back",
    "膝立ち・四つん這い": "Kneeling / All Fours",
    "寝そべり": "Lying Down",
    "特殊": "Special",
    "膝立ち": "Kneeling",
    "横座り・女の子座り": "Side-Sitting",
    "前かがみ": "Leaning Forward",
    "のけぞり・反り": "Arching Back",
    "ひねり": "Twisting",
    "かわいい系": "Cute",
    "胸寄せ・谷間強調系": "Chest Emphasis",
    "セクシー・露骨寄り系": "Explicit Sexy",
    "立位": "Standing (Couple)",
    "顔寄せ系": "Faces Close (Couple)",
    "正常位": "Missionary (Couple)",
    "後背位": "From Behind (Couple)",
    "座位": "Seated (Couple)",
    "背面座位": "Reverse Seated (Couple)",
    "騎乗位": "Riding (Couple)",
    "側位": "Side-Lying (Couple)",
    "対面座位": "Face-to-Face Seated (Couple)",
    "立位密着": "Standing Embrace (Couple)",
    "座位密着": "Seated Embrace (Couple)",
    "密着": "Close Embrace (Couple)",
}

# Pose categories that are explicit and must stay behind the NSFW toggle.
EXPLICIT_POSE_CATEGORIES = {
    "Explicit Sexy",
    "Chest Emphasis",
    "Missionary (Couple)",
    "From Behind (Couple)",
    "Reverse Seated (Couple)",
    "Riding (Couple)",
    "Side-Lying (Couple)",
    "Face-to-Face Seated (Couple)",
}


def _normalize_pose_item(item):
    """Translate cached Japanese pose categories and flag explicit categories as NSFW."""
    if not isinstance(item, dict):
        return item
    mapped = CAT_MAP.get(item.get("category", ""))
    if mapped:
        item["categoryEn"] = mapped
    if item.get("categoryEn") in EXPLICIT_POSE_CATEGORIES or item.get("line") == "glamour":
        item["isGlamour"] = True
    return item

ANGLE_MAP = {
    "\u6b63\u9762": "Front",
    "\u4e0a\u304b\u3089": "High Angle",
    "\u4e0b\u304b\u3089": "Low Angle",
    "\u6a2a": "Side",
    "\u659c\u3081": "3/4 Diagonal",
}


def fetch_remote_text(url):
    """Fetch remote text using curl.exe with urllib fallback."""
    try:
        raw = subprocess.check_output(
            ["curl.exe", "-sSL", "--max-time", "15", url]
        )
        return raw.decode("utf-8", "replace")
    except Exception:
        req = Request(url, headers={"User-Agent": "Mozilla/5.0"})
        resp = urlopen(req, timeout=15)
        return resp.read().decode("utf-8", "replace")


def fetch_pose_gallery_html():
    return fetch_remote_text(POSE_GALLERY_URL)


MAX_PROXY_BYTES = 15 * 1024 * 1024  # 15 MB


def fetch_remote_image(url):
    """Fetch a remote image so the UI can re-encode it same-origin (needed to paste refs into chat)."""
    parsed = urlparse(url or "")
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise ValueError("Only absolute http(s) image URLs are allowed")
    try:
        req = Request(url, headers={"User-Agent": "Mozilla/5.0 LeonardoStudio"})
        resp = urlopen(req, timeout=20)
        ctype = (resp.headers.get("Content-Type") or "").split(";")[0].strip().lower()
        data = resp.read(MAX_PROXY_BYTES + 1)
    except HTTPError:
        raise
    except Exception:
        data = subprocess.check_output(["curl.exe", "-sSL", "--max-time", "20", url])
        ctype = ""
    if not ctype.startswith("image/"):
        guessed, _ = mimetypes.guess_type(parsed.path)
        ctype = guessed or ctype
    if not ctype.startswith("image/"):
        raise ValueError("Remote resource is not an image")
    if len(data) > MAX_PROXY_BYTES:
        raise ValueError("Image exceeds 15 MB proxy limit")
    return ctype, data


def call_director_llm(payload):
    """Forward a Director request to any OpenAI-compatible chat endpoint (Venice, Gemini, OpenAI, Ollama, LM Studio)."""
    base = str(payload.get("baseUrl") or "").strip().rstrip("/")
    model = str(payload.get("model") or "").strip()
    api_key = str(payload.get("apiKey") or "").strip()
    messages = payload.get("messages")
    parsed = urlparse(base)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise ValueError("Director base URL must be an absolute http(s) URL")
    if not model:
        raise ValueError("Director model is required")
    if not isinstance(messages, list) or not messages:
        raise ValueError("Director messages are required")

    try:
        temperature = float(payload.get("temperature", 0.6))
    except (TypeError, ValueError):
        temperature = 0.6
    body = json.dumps(
        {"model": model, "messages": messages, "temperature": temperature},
        ensure_ascii=False,
    ).encode("utf-8")
    headers = {"Content-Type": "application/json", "User-Agent": "LeonardoStudio/0.6"}
    if api_key:
        headers["Authorization"] = "Bearer " + api_key
    req = Request(base + "/chat/completions", data=body, headers=headers)
    try:
        resp = urlopen(req, timeout=90)
    except HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")[:600]
        raise ValueError("Provider returned HTTP {0}: {1}".format(exc.code, detail))
    data = json.loads(resp.read().decode("utf-8", "replace"))
    try:
        content = data["choices"][0]["message"]["content"]
    except (KeyError, IndexError, TypeError):
        raise ValueError("Provider response did not contain a chat completion")
    return {"content": content, "model": data.get("model", model)}


def save_generated_bytes(raw_bytes, ext=".png", prefix="gen"):
    """Persist generated image bytes into data/uploads and return URL + absolute path."""
    ensure_storage()
    if not ext.startswith("."):
        ext = "." + ext
    safe_name = "{0}_{1}_{2}{3}".format(prefix, int(time.time()), uuid.uuid4().hex[:6], ext.lower())
    target = os.path.join(UPLOADS_DIR, safe_name)
    with open(target, "wb") as f:
        f.write(raw_bytes)
    return "/uploads/{0}".format(safe_name), target


def _normalize_base_url(base_url):
    base = str(base_url or "").strip().rstrip("/")
    parsed = urlparse(base)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise ValueError("Remote URL must start with http:// or https://")
    return base


COMFYUI_PROFILES = {
    "sdxl_photoreal": {
        "width": 832,
        "height": 1216,
        "steps": 35,
        "cfg": 5.0,
        "sampler_name": "dpmpp_2m",
        "scheduler": "karras",
        "clip_skip": 1,
    },
    "illustrious_anime": {
        "width": 832,
        "height": 1216,
        "steps": 28,
        "cfg": 6.0,
        "sampler_name": "euler_ancestral",
        "scheduler": "normal",
        "clip_skip": 2,
    },
    "pony_v6": {
        "width": 832,
        "height": 1216,
        "steps": 30,
        "cfg": 7.0,
        "sampler_name": "euler_ancestral",
        "scheduler": "normal",
        "clip_skip": 2,
    },
    "flux_schnell": {
        "width": 1024,
        "height": 1024,
        "steps": 4,
        "cfg": 1.0,
        "sampler_name": "euler",
        "scheduler": "simple",
        "clip_skip": 1,
    },
}


def detect_comfy_family(checkpoint):
    s = str(checkpoint or "").lower()
    if "pony" in s:
        return "pony_v6"
    if "illustrious" in s or "noob" in s:
        return "illustrious_anime"
    if "flux" in s:
        return "flux_schnell"
    return "sdxl_photoreal"


def fetch_comfyui_models(base_url):
    """Fetch installed checkpoint filenames from a local or Colab ComfyUI instance."""
    base = _normalize_base_url(base_url)
    req = Request(base + "/object_info/CheckpointLoaderSimple", headers={"User-Agent": "LeonardoStudio/1.0"})
    resp = urlopen(req, timeout=20)
    info = json.loads(resp.read().decode("utf-8", "replace"))
    ckpt_list = info["CheckpointLoaderSimple"]["input"]["required"]["ckpt_name"][0]
    return {"ok": True, "models": list(ckpt_list)}


def inspect_comfyui_capabilities(base_url):
    """Query ComfyUI /object_info for checkpoint, ControlNet, IP-Adapter, and Upscale support."""
    base = _normalize_base_url(base_url)
    req = Request(base + "/object_info", headers={"User-Agent": "LeonardoStudio/1.0"})
    resp = urlopen(req, timeout=25)
    info = json.loads(resp.read().decode("utf-8", "replace"))

    models = []
    if "CheckpointLoaderSimple" in info:
        models = list(info["CheckpointLoaderSimple"]["input"]["required"]["ckpt_name"][0])

    controlnets = []
    if "ControlNetLoader" in info:
        controlnets = list(info["ControlNetLoader"]["input"]["required"]["control_net_name"][0])

    upscale_models = []
    if "UpscaleModelLoader" in info:
        upscale_models = list(info["UpscaleModelLoader"]["input"]["required"]["model_name"][0])

    has_ipadapter = "IPAdapterUnifiedLoader" in info and "IPAdapterApply" in info
    has_clip_skip = "CLIPSetLastLayer" in info
    return {
        "ok": True,
        "models": models,
        "controlnets": controlnets,
        "upscaleModels": upscale_models,
        "capabilities": {
            "clipSkip": has_clip_skip,
            "controlNet": bool("ControlNetLoader" in info and controlnets),
            "ipAdapter": has_ipadapter,
            "upscaleModel": bool("UpscaleModelLoader" in info and upscale_models),
            "latentUpscale": "LatentUpscaleBy" in info,
        },
    }


def upload_image_to_comfyui(base_url, image_url, prefix="ref"):
    """Fetch an image (local /uploads/ or remote) and upload it to ComfyUI /upload/image."""
    base = _normalize_base_url(base_url)
    if str(image_url).startswith("/uploads/"):
        rel = image_url[len("/uploads/"):]
        path = os.path.join(UPLOADS_DIR, rel)
        with open(path, "rb") as f:
            raw = f.read()
        ext = os.path.splitext(rel)[1] or ".png"
    else:
        ctype, raw = fetch_remote_image(image_url)
        ext = mimetypes.guess_extension(ctype) or ".png"

    fname = "{0}_{1}{2}".format(prefix, uuid.uuid4().hex[:8], ext)
    boundary = "----LeonardoBoundary" + uuid.uuid4().hex[:12]
    body = (
        "--{0}\r\n"
        'Content-Disposition: form-data; name="image"; filename="{1}"\r\n'
        "Content-Type: image/png\r\n\r\n"
    ).format(boundary, fname).encode("utf-8") + raw + "\r\n--{0}--\r\n".format(boundary).encode("utf-8")
    req = Request(
        base + "/upload/image",
        data=body,
        headers={
            "Content-Type": "multipart/form-data; boundary=" + boundary,
            "User-Agent": "LeonardoStudio/1.0",
        },
    )
    resp = urlopen(req, timeout=30)
    res = json.loads(resp.read().decode("utf-8", "replace"))
    return res.get("name") or fname


def build_comfyui_workflow(
    prompt,
    negative_prompt="",
    checkpoint="",
    width=None,
    height=None,
    steps=None,
    cfg=None,
    seed=None,
    family=None,
    sampler_name=None,
    scheduler=None,
    clip_skip=None,
    upscale=False,
    pose_image_name=None,
    controlnet_name=None,
    identity_image_name=None,
    use_ipadapter=False,
):
    """Build a model-aware ComfyUI API workflow with CLIP Skip, ControlNet, IP-Adapter, and optional HiRes pass."""
    ckpt = checkpoint or "juggernautXL_v9.safetensors"
    fam = family if family in COMFYUI_PROFILES else detect_comfy_family(ckpt)
    prof = COMFYUI_PROFILES[fam]

    use_seed = int(seed) if seed not in (None, "", -1) else random.randint(1, 2**31 - 1)
    use_w = int(width or prof["width"])
    use_h = int(height or prof["height"])
    use_steps = max(1, min(60, int(steps or prof["steps"])))
    use_cfg = float(cfg if cfg is not None else prof["cfg"])
    use_sampler = sampler_name or prof["sampler_name"]
    use_scheduler = scheduler or prof["scheduler"]
    use_clip_skip = int(clip_skip if clip_skip is not None else prof["clip_skip"])
    neg = "" if fam == "flux_schnell" else (negative_prompt or "lowres, bad anatomy, bad hands, watermark, text")

    wf = {
        "4": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": ckpt}},
        "5": {"class_type": "EmptyLatentImage", "inputs": {"width": use_w, "height": use_h, "batch_size": 1}},
    }

    model_ref = ["4", 0]
    clip_ref = ["4", 1]
    if use_clip_skip > 1:
        wf["10"] = {
            "class_type": "CLIPSetLastLayer",
            "inputs": {"clip": clip_ref, "stop_at_clip_layer": -abs(use_clip_skip)},
        }
        clip_ref = ["10", 0]

    wf["6"] = {"class_type": "CLIPTextEncode", "inputs": {"text": prompt, "clip": clip_ref}}
    wf["7"] = {"class_type": "CLIPTextEncode", "inputs": {"text": neg, "clip": clip_ref}}
    pos_ref = ["6", 0]

    if pose_image_name and controlnet_name:
        wf["20"] = {"class_type": "LoadImage", "inputs": {"image": pose_image_name}}
        wf["21"] = {"class_type": "ControlNetLoader", "inputs": {"control_net_name": controlnet_name}}
        wf["22"] = {
            "class_type": "ControlNetApply",
            "inputs": {"conditioning": pos_ref, "control_net": ["21", 0], "image": ["20", 0], "strength": 0.75},
        }
        pos_ref = ["22", 0]

    if identity_image_name and use_ipadapter:
        wf["30"] = {"class_type": "LoadImage", "inputs": {"image": identity_image_name}}
        wf["31"] = {
            "class_type": "IPAdapterUnifiedLoader",
            "inputs": {"model": model_ref, "preset": "PLUS FACE (portraits)"},
        }
        wf["32"] = {
            "class_type": "IPAdapterApply",
            "inputs": {
                "ipadapter": ["31", 1],
                "model": ["31", 0],
                "image": ["30", 0],
                "weight": 0.72,
                "noise": 0.0,
                "weight_type": "style and composition",
            },
        }
        model_ref = ["32", 0]

    wf["3"] = {
        "class_type": "KSampler",
        "inputs": {
            "seed": use_seed,
            "steps": use_steps,
            "cfg": use_cfg,
            "sampler_name": use_sampler,
            "scheduler": use_scheduler,
            "denoise": 1.0,
            "model": model_ref,
            "positive": pos_ref,
            "negative": ["7", 0],
            "latent_image": ["5", 0],
        },
    }

    latent_out = ["3", 0]
    if upscale:
        wf["40"] = {
            "class_type": "LatentUpscaleBy",
            "inputs": {"samples": latent_out, "upscale_method": "nearest-exact", "scale_by": 1.5},
        }
        wf["41"] = {
            "class_type": "KSampler",
            "inputs": {
                "seed": use_seed + 1,
                "steps": max(10, use_steps // 2),
                "cfg": use_cfg,
                "sampler_name": use_sampler,
                "scheduler": use_scheduler,
                "denoise": 0.42,
                "model": model_ref,
                "positive": pos_ref,
                "negative": ["7", 0],
                "latent_image": ["40", 0],
            },
        }
        latent_out = ["41", 0]

    wf["8"] = {"class_type": "VAEDecode", "inputs": {"samples": latent_out, "vae": ["4", 2]}}
    wf["9"] = {"class_type": "SaveImage", "inputs": {"filename_prefix": "LeonardoStudio", "images": ["8", 0]}}
    return wf


def generate_via_comfyui(payload):
    """Submit model-aware workflow to ComfyUI, poll history, save output PNG + .meta.json diagnostics."""
    t0 = time.time()
    base = _normalize_base_url(payload.get("baseUrl"))
    prompt = str(payload.get("prompt") or "").strip()
    if not prompt:
        raise ValueError("Prompt is required")
    checkpoint = str(payload.get("checkpoint") or "").strip()
    if not checkpoint:
        models_info = fetch_comfyui_models(base)
        models = models_info.get("models") or []
        if not models:
            raise ValueError("No checkpoints found in ComfyUI models/checkpoints")
        checkpoint = models[0]

    fam = payload.get("family") or detect_comfy_family(checkpoint)
    if fam not in COMFYUI_PROFILES:
        fam = detect_comfy_family(checkpoint)
    prof = COMFYUI_PROFILES[fam]

    use_seed = int(payload.get("seed")) if payload.get("seed") not in (None, "", -1) else random.randint(1, 2**31 - 1)
    use_w = int(payload.get("width") or prof["width"])
    use_h = int(payload.get("height") or prof["height"])
    use_steps = int(payload.get("steps") or prof["steps"])
    use_cfg = float(payload.get("cfg") if payload.get("cfg") not in (None, "") else prof["cfg"])
    use_sampler = payload.get("sampler") or prof["sampler_name"]
    use_scheduler = payload.get("scheduler") or prof["scheduler"]
    use_clip_skip = int(payload.get("clipSkip") if payload.get("clipSkip") not in (None, "") else prof["clip_skip"])
    use_upscale = bool(payload.get("upscale", False))

    pose_img_name = None
    cn_name = None
    id_img_name = None
    use_ipadapter = False
    ref_notes = []

    want_cn = bool(payload.get("useControlNet")) and bool(payload.get("poseRefUrl"))
    want_ipa = bool(payload.get("useIpAdapter")) and bool(payload.get("identityRefUrl"))
    if want_cn or want_ipa:
        try:
            caps = inspect_comfyui_capabilities(base)
            if want_cn:
                if caps["capabilities"]["controlNet"] and caps["controlnets"]:
                    pose_img_name = upload_image_to_comfyui(base, payload["poseRefUrl"], "pose")
                    cn_name = next((c for c in caps["controlnets"] if "pose" in c.lower()), caps["controlnets"][0])
                else:
                    ref_notes.append("ControlNet node/model unavailable on this ComfyUI server; skipped pose ControlNet.")
            if want_ipa:
                if caps["capabilities"]["ipAdapter"]:
                    id_img_name = upload_image_to_comfyui(base, payload["identityRefUrl"], "id")
                    use_ipadapter = True
                else:
                    ref_notes.append("IPAdapterUnifiedLoader not installed on this ComfyUI server; skipped IP-Adapter.")
        except Exception as exc:
            ref_notes.append("Capability probe skipped: " + str(exc))

    workflow = build_comfyui_workflow(
        prompt=prompt,
        negative_prompt=str(payload.get("negativePrompt") or ""),
        checkpoint=checkpoint,
        width=use_w,
        height=use_h,
        steps=use_steps,
        cfg=use_cfg,
        seed=use_seed,
        family=fam,
        sampler_name=use_sampler,
        scheduler=use_scheduler,
        clip_skip=use_clip_skip,
        upscale=use_upscale,
        pose_image_name=pose_img_name,
        controlnet_name=cn_name,
        identity_image_name=id_img_name,
        use_ipadapter=use_ipadapter,
    )
    client_id = uuid.uuid4().hex
    req_body = json.dumps({"prompt": workflow, "client_id": client_id}).encode("utf-8")
    req = Request(
        base + "/prompt",
        data=req_body,
        headers={"Content-Type": "application/json", "User-Agent": "LeonardoStudio/1.0"},
    )
    resp = urlopen(req, timeout=30)
    queued = json.loads(resp.read().decode("utf-8", "replace"))
    prompt_id = queued.get("prompt_id")
    if not prompt_id:
        raise ValueError("ComfyUI did not return prompt_id")

    deadline = time.time() + 180
    image_meta = None
    while time.time() < deadline:
        time.sleep(1.2)
        h_req = Request(base + "/history/" + prompt_id, headers={"User-Agent": "LeonardoStudio/1.0"})
        h_resp = urlopen(h_req, timeout=15)
        hist = json.loads(h_resp.read().decode("utf-8", "replace"))
        entry = hist.get(prompt_id)
        if not entry:
            continue
        outputs = entry.get("outputs") or {}
        for node_out in outputs.values():
            imgs = node_out.get("images") or []
            if imgs:
                image_meta = imgs[0]
                break
        if image_meta:
            break

    if not image_meta:
        raise ValueError("Timed out waiting for ComfyUI render")

    fname = image_meta.get("filename", "output.png")
    subfolder = image_meta.get("subfolder", "")
    ftype = image_meta.get("type", "output")
    view_url = "{0}/view?filename={1}&subfolder={2}&type={3}".format(base, fname, subfolder, ftype)
    raw = urlopen(Request(view_url, headers={"User-Agent": "LeonardoStudio/1.0"}), timeout=30).read()
    _, ext = os.path.splitext(fname)
    url, abs_path = save_generated_bytes(raw, ext=ext or ".png", prefix="comfy")

    elapsed_ms = int((time.time() - t0) * 1000)
    diagnostics = {
        "family": fam,
        "qualityTier": payload.get("qualityTier") or "balanced",
        "checkpoint": checkpoint,
        "seed": use_seed,
        "steps": use_steps,
        "cfg": use_cfg,
        "sampler": use_sampler,
        "scheduler": use_scheduler,
        "clipSkip": use_clip_skip,
        "width": use_w,
        "height": use_h,
        "upscaled": use_upscale,
        "controlNetApplied": Boolean(pose_img_name and cn_name),
        "ipAdapterApplied": Boolean(id_img_name and use_ipadapter),
        "refNotes": ref_notes,
        "elapsedMs": elapsed_ms,
        "positivePrompt": prompt,
        "negativePrompt": str(payload.get("negativePrompt") or ""),
        "workflow": workflow,
    }
    write_utf8(abs_path + ".meta.json", json.dumps(diagnostics, indent=2, ensure_ascii=False))
    return {"ok": True, "provider": "comfyui", "url": url, "path": abs_path, "checkpoint": checkpoint, "diagnostics": diagnostics}


def generate_via_hf_space(payload):
    """Generate an image for free on a public Hugging Face Space via gradio_client."""
    try:
        from gradio_client import Client
    except ImportError:
        raise RuntimeError("gradio_client is not installed. Run: pip install gradio_client")

    space = str(payload.get("space") or "black-forest-labs/FLUX.1-schnell").strip()
    prompt = str(payload.get("prompt") or "").strip()
    if not prompt:
        raise ValueError("Prompt is required")
    width = int(payload.get("width") or 768)
    height = int(payload.get("height") or 1024)
    steps = max(1, min(12, int(payload.get("steps") or 4)))

    client = Client(space)
    try:
        res = client.predict(
            prompt=prompt,
            seed=0,
            randomize_seed=True,
            width=width,
            height=height,
            num_inference_steps=steps,
            api_name="/infer",
        )
    except Exception:
        res = client.predict(prompt, 0, True, width, height, steps, api_name="/infer")

    img_path = None
    if isinstance(res, (list, tuple)) and res:
        first = res[0]
        if isinstance(first, dict):
            img_path = first.get("path") or first.get("url")
        elif isinstance(first, str):
            img_path = first
    elif isinstance(res, dict):
        img_path = res.get("path") or res.get("url")
    elif isinstance(res, str):
        img_path = res

    if not img_path or not os.path.exists(img_path):
        raise ValueError("Hugging Face Space did not return a local image file")

    with open(img_path, "rb") as f:
        raw = f.read()
    _, ext = os.path.splitext(img_path)
    url, abs_path = save_generated_bytes(raw, ext=ext or ".png", prefix="hf")
    return {"ok": True, "provider": "hf_space", "url": url, "path": abs_path, "space": space}


def generate_via_cloudflare(payload):
    """Generate an image using Cloudflare Workers AI free tier (@cf/black-forest-labs/flux-1-schnell)."""
    account_id = str(payload.get("accountId") or "").strip()
    api_token = str(payload.get("apiToken") or "").strip()
    prompt = str(payload.get("prompt") or "").strip()
    if not account_id or not api_token:
        raise ValueError("Cloudflare Account ID and API Token are required")
    if not prompt:
        raise ValueError("Prompt is required")

    endpoint = "https://api.cloudflare.com/client/v4/accounts/{0}/ai/run/@cf/black-forest-labs/flux-1-schnell".format(account_id)
    body = json.dumps({"prompt": prompt, "steps": max(1, min(8, int(payload.get("steps") or 4)))}).encode("utf-8")
    req = Request(
        endpoint,
        data=body,
        headers={
            "Authorization": "Bearer " + api_token,
            "Content-Type": "application/json",
            "User-Agent": "LeonardoStudio/0.8",
        },
    )
    resp = urlopen(req, timeout=60)
    data = json.loads(resp.read().decode("utf-8", "replace"))
    b64_img = ((data.get("result") or {}).get("image")) or ""
    if not b64_img:
        raise ValueError("Cloudflare AI did not return an image")
    raw = base64.b64decode(b64_img)
    url, abs_path = save_generated_bytes(raw, ext=".png", prefix="cf")
    return {"ok": True, "provider": "cloudflare", "url": url, "path": abs_path}


def build_pose_catalog(force_refresh=False):
    """Fetch, normalize, and cache the online Pose Supermarket catalog."""
    ensure_dir(DATA_DIR)
    if not force_refresh and os.path.exists(POSE_CATALOG_FILE):
        try:
            with io.open(POSE_CATALOG_FILE, "r", encoding="utf-8") as f:
                cached = json.loads(f.read())
            if isinstance(cached, dict) and cached.get("items"):
                cached["items"] = [_normalize_pose_item(i) for i in cached["items"]]
                return cached
        except Exception:
            pass

    html = fetch_pose_gallery_html()
    marker = html.find("const D=")
    if marker != -1:
        arr_start = html.find("[", marker)
        if arr_start == -1:
            raise ValueError("Could not locate pose array start in gallery HTML")
        raw_items, _ = json.JSONDecoder().raw_decode(html, arr_start)
        base_url = POSE_GALLERY_URL
    else:
        raw_items = json.loads(fetch_remote_text(ANHAO_BASE + "data/pose-zh.json"))
        base_url = ANHAO_BASE
    items = []
    for row in raw_items:
        line_jp = row.get("\u7cfb\u7d71") or row.get("\u4f53\u7cfb") or ""
        line_key, line_en = LINE_MAP.get(line_jp, ("standard", line_jp or "Standard"))
        if "\u6027\u611f" in line_jp or "\u7f20\u7ef5" in line_jp:
            line_key = "glamour"
        cat_jp = row.get("\u5206\u985e") or row.get("\u5206\u7c7b") or ""
        cat_en = CAT_MAP.get(cat_jp, cat_jp or "Pose")
        angle_jp = row.get("\u30a2\u30f3\u30b0\u30eb") or row.get("\u89d2\u5ea6") or ""
        angle_en = ANGLE_MAP.get(angle_jp, angle_jp or "Front")
        code = row.get("\u30dd\u30fc\u30ba\u756a\u53f7") or row.get("\u59ff\u52bf\u7f16\u53f7") or ""
        name_jp = row.get("\u30dd\u30fc\u30ba\u540d") or row.get("\u59ff\u52bf\u540d\u79f0") or ""
        thumb_rel = row.get("\u30b5\u30e0\u30cd") or row.get("\u7f29\u7565\u56fe") or ""
        full_rel = row.get("\u539f\u5bf8") or row.get("\u539f\u56fe") or ""
        items.append(
            {
                "id": row.get("id", ""),
                "code": code,
                "line": line_key,
                "lineEn": line_en,
                "category": cat_jp,
                "categoryEn": cat_en,
                "name": name_jp,
                "angle": angle_jp,
                "angleEn": angle_en,
                "thumbUrl": base_url + thumb_rel.lstrip("/") if thumb_rel else "",
                "fullUrl": base_url + full_rel.lstrip("/") if full_rel else "",
                "isGlamour": line_key == "glamour",
            }
        )

    items = [_normalize_pose_item(i) for i in items]
    catalog = {
        "total": len(items),
        "sourceUrl": base_url,
        "items": items,
    }
    write_utf8(POSE_CATALOG_FILE, json.dumps(catalog, indent=2, ensure_ascii=False))
    return catalog


OUTFIT_CAT_MAP = {
    "\u5185\u8863\u30fb\u7761\u8863": ("lingerie", "Lingerie & Sleepwear"),
    "\u5c45\u5bb6\u4e0e\u7761\u8863": ("lingerie", "Lingerie & Sleepwear"),
    "\u6027\u611f\u7a7f\u642d": ("sexy", "Sexy / Glamour"),
    "\u6cf3\u88c5\u30fb\u5ea6\u5047": ("swimwear", "Swimwear"),
    "\u6cf3\u88c5": ("swimwear", "Swimwear"),
    "\u804c\u4e1a\u4e0e\u89d2\u8272\u626e\u6f14": ("cosplay", "Cosplay & Uniforms"),
    "\u5236\u670d\u4e0e\u6821\u56ed\u98ce": ("cosplay", "Cosplay & Uniforms"),
    "\u5076\u50cf\u4e0e\u821e\u53f0": ("cosplay", "Cosplay & Uniforms"),
    "\u6d3e\u5bf9\u30fb\u793c\u670d": ("party", "Party & Evening"),
    "\u793c\u670d\u4e0e\u6d3e\u5bf9": ("party", "Party & Evening"),
    "\u5947\u5e7b": ("fantasy", "Fantasy & Traditional"),
    "\u548c\u670d": ("fantasy", "Fantasy & Traditional"),
    "\u4e2d\u56fd\u5386\u4ee3": ("fantasy", "Fantasy & Traditional"),
    "\u6d1b\u4e3d\u5854\u4e0e\u5730\u96f7\u7cfb": ("fantasy", "Fantasy & Traditional"),
    "\u519b\u4e8b\u4e0e\u79d1\u5e7b": ("fantasy", "Fantasy & Traditional"),
}


def _normalize_outfit_item(item):
    """Add English categoryKey/categoryEn and flag lingerie/sexy/swimwear items."""
    if not isinstance(item, dict):
        return item
    cat = item.get("category", "")
    cat_key, cat_en = OUTFIT_CAT_MAP.get(cat, ("casual", "Seasonal & Casual"))
    item["categoryKey"] = cat_key
    item["categoryEn"] = cat_en
    if cat_key in ("lingerie", "sexy", "swimwear"):
        item["isGlamour"] = True
    return item


def build_outfit_catalog(force_refresh=False):
    """Fetch, normalize, and cache the 1,400+ Outfit Supermarket catalog from ai-pose-gallery.anhao.app."""
    ensure_dir(DATA_DIR)
    if not force_refresh and os.path.exists(OUTFIT_CATALOG_FILE):
        try:
            with io.open(OUTFIT_CATALOG_FILE, "r", encoding="utf-8") as f:
                cached = json.loads(f.read())
            if isinstance(cached, dict) and cached.get("items"):
                cached["items"] = [_normalize_outfit_item(i) for i in cached["items"]]
                return cached
        except Exception:
            pass

    items = []
    for source_key, source_en, rel_json in OUTFIT_DATASETS:
        try:
            raw_text = fetch_remote_text(ANHAO_BASE + rel_json)
            rows = json.loads(raw_text)
            if not isinstance(rows, list):
                continue
        except Exception:
            continue

        for row in rows:
            oid = row.get("id", "")
            cat = row.get("\u5206\u7c7b", "")
            name_zh = row.get("\u670d\u88c5\u540d\u79f0", "")
            kw_en = row.get("\u5173\u952e\u8bcd", "")
            tags = row.get("\u6807\u7b7e", [])
            thumb_rel = row.get("\u7f29\u7565\u56fe", "")
            full_rel = row.get("\u539f\u56fe", "") or row.get("\u9884\u89c8\u56fe", "")

            hay = u"{0} {1} {2}".format(
                kw_en, name_zh, u" ".join(tags) if isinstance(tags, list) else u""
            ).lower()
            is_glamour = any(h in hay for h in GLAMOUR_HINTS)

            display_name = kw_en.strip() if kw_en else (name_zh or oid)
            if len(display_name) > 54:
                display_name = display_name[:51].rstrip() + "..."

            items.append(
                {
                    "id": "{0}_{1}".format(source_key, oid) if oid else uuid.uuid4().hex[:8],
                    "code": oid,
                    "source": source_key,
                    "sourceEn": source_en,
                    "category": cat,
                    "name": display_name,
                    "nameZh": name_zh,
                    "description": kw_en or name_zh,
                    "thumbUrl": ANHAO_BASE + thumb_rel.lstrip("/") if thumb_rel else "",
                    "fullUrl": ANHAO_BASE + full_rel.lstrip("/") if full_rel else "",
                    "isGlamour": is_glamour,
                }
            )

    items = [_normalize_outfit_item(i) for i in items]
    catalog = {
        "total": len(items),
        "sourceUrl": ANHAO_BASE,
        "items": items,
    }
    if items:
        write_utf8(OUTFIT_CATALOG_FILE, json.dumps(catalog, indent=2, ensure_ascii=False))
    return catalog


def build_portrait_catalog(force_refresh=False):
    """Fetch, normalize, and cache the 1,499 CC0 Portrait Supermarket catalog from ai-pose-gallery.anhao.app."""
    ensure_dir(DATA_DIR)
    if not force_refresh and os.path.exists(PORTRAIT_CATALOG_FILE):
        try:
            with io.open(PORTRAIT_CATALOG_FILE, "r", encoding="utf-8") as f:
                cached = json.loads(f.read())
            if isinstance(cached, dict) and cached.get("items"):
                return cached
        except Exception:
            pass

    raw_text = fetch_remote_text(ANHAO_BASE + "data/portrait-zh.json")
    rows = json.loads(raw_text)
    if not isinstance(rows, list):
        raise ValueError("Unexpected portrait catalog format")

    items = []
    for row in rows:
        pid = row.get("id", "")
        hair_zh = row.get("\u53d1\u957f", "")
        hair_key, hair_en = HAIR_MAP.get(hair_zh, ("other", hair_zh or "Portrait"))
        section_zh = row.get("\u5206\u533a", "")
        style_zh = row.get("\u53d1\u578b\u540d\u79f0", "")
        title_zh = row.get("\u6807\u9898", "") or style_zh or pid
        thumb_rel = row.get("\u7f29\u7565\u56fe", "")
        full_rel = row.get("\u539f\u56fe", "")
        items.append(
            {
                "id": "port_{0}".format(pid) if pid else uuid.uuid4().hex[:8],
                "code": pid,
                "hair": hair_key,
                "hairEn": hair_en,
                "section": section_zh,
                "name": title_zh,
                "traits": u"{0} ({1}, {2})".format(hair_en, style_zh, section_zh).strip(),
                "thumbUrl": ANHAO_BASE + thumb_rel.lstrip("/") if thumb_rel else "",
                "fullUrl": ANHAO_BASE + full_rel.lstrip("/") if full_rel else "",
                "popular": bool(row.get("\u70ed\u95e8", False)),
            }
        )

    items = [_normalize_outfit_item(i) for i in items]
    catalog = {
        "total": len(items),
        "sourceUrl": ANHAO_BASE,
        "items": items,
    }
    if items:
        write_utf8(PORTRAIT_CATALOG_FILE, json.dumps(catalog, indent=2, ensure_ascii=False))
    return catalog

DEFAULT_PORT = int(os.environ.get("STUDIO_PORT", "8765"))
MAX_UPLOAD_BYTES = 25 * 1024 * 1024  # 25 MB
SCHEMA_VERSION = 3
BACKUP_V2_FILE = os.path.join(DATA_DIR, "studio.v2.bak.json")

DEFAULT_ART_DIRECTION = {
    "mode": "basic",
    "style": "semi_real",
    "medium": "model_native",
    "linework": "clean_fine_lines",
    "shading": "soft_gradient",
    "colorGrade": "neutral_natural",
    "gradeStrength": 50,
    "lighting": "auto",
    "camera": "auto",
    "noBg": False,
    "nsfw": True,
    "artisticIntent": "auto",
}


def _default_modify_draft():
    return {
        "sourceType": "vault",
        "characterId": None,
        "externalPrimaryRef": None,
        "externalPortraitRef": None,
        "locks": {
            "lockFace": True,
            "lockHair": True,
            "lockBody": True,
            "lockTraits": True,
            "lockStyle": False,
        },
        "deltas": {
            "outfit": {"enabled": False, "refUrl": None, "text": ""},
            "pose": {"enabled": False, "refUrl": None, "camera": ""},
            "expressionHair": {"enabled": False, "expression": "", "hairOverride": ""},
            "actionProps": {"enabled": False, "action": "", "props": ""},
            "sceneLighting": {"enabled": False, "scene": "", "lighting": "", "noBg": False},
            "artDirection": {"enabled": False},
        },
    }


def _normalize_character_v3(ch):
    if not isinstance(ch, dict):
        return ch
    out = dict(ch)
    out.setdefault("signatureOutfit", "")
    out.setdefault("bodySilhouette", out.get("silhouette", ""))
    out.setdefault("eyesFace", out.get("eyes", ""))
    out.setdefault("fixedTraits", out.get("vibe", "") or out.get("traits", ""))
    face_ref = out.get("faceRef") or out.get("portraitUrl") or ""
    out["faceRef"] = face_ref
    anchors = out.get("anchors")
    if not isinstance(anchors, dict):
        anchors = {
            "portrait": (
                {
                    "imageUrl": face_ref,
                    "framing": "Bust-Up",
                    "lighting": "Legacy FaceRef",
                    "prompt": "",
                    "updatedAt": out.get("updatedAt"),
                }
                if face_ref
                else None
            ),
            "hero": (
                {
                    "imageUrl": out.get("heroUrl"),
                    "shot": "Full-Body Heroic Stance",
                    "outfitRef": None,
                    "prompt": "",
                    "updatedAt": out.get("updatedAt"),
                }
                if out.get("heroUrl")
                else None
            ),
        }
    else:
        anchors = {
            "portrait": anchors.get("portrait"),
            "hero": anchors.get("hero"),
        }
    out["anchors"] = anchors
    out["variants"] = list(out.get("variants", [])) if isinstance(out.get("variants"), list) else []
    return out


def _normalize_art_direction(raw):
    """Merge partial artDirection settings with defaults and sanitize values."""
    merged = dict(DEFAULT_ART_DIRECTION)
    if isinstance(raw, dict):
        for key in DEFAULT_ART_DIRECTION:
            if key in raw and raw[key] is not None:
                merged[key] = raw[key]
    merged["mode"] = "advanced" if merged.get("mode") == "advanced" else "basic"
    try:
        strength = int(merged.get("gradeStrength", 50))
    except (TypeError, ValueError):
        strength = 50
    merged["gradeStrength"] = max(0, min(100, strength))
    merged["noBg"] = bool(merged.get("noBg", False))
    merged["nsfw"] = bool(merged.get("nsfw", True))
    return merged


def migrate_state(data):
    """Migrate v1/v2 studio state to Schema v3 without losing user data."""
    source = data if isinstance(data, dict) else {}
    raw_settings = source.get("settings")
    settings = dict(raw_settings) if isinstance(raw_settings, dict) else {}
    settings["artDirection"] = _normalize_art_direction(settings.get("artDirection"))

    raw_ui = source.get("ui")
    ui = {
        "activeMode": "create",
        "activeCreatePhase": 1,
        "activeModifyStep": 1,
        "lang": "en",
    }
    if isinstance(raw_ui, dict):
        ui.update(raw_ui)

    raw_draft = source.get("modifyDraft")
    draft = _default_modify_draft()
    if isinstance(raw_draft, dict):
        for k in ("sourceType", "characterId", "externalPrimaryRef", "externalPortraitRef"):
            if k in raw_draft:
                draft[k] = raw_draft[k]
        if isinstance(raw_draft.get("locks"), dict):
            draft["locks"].update(raw_draft["locks"])
        if isinstance(raw_draft.get("deltas"), dict):
            for dk, dv in raw_draft["deltas"].items():
                if isinstance(dv, dict) and dk in draft["deltas"]:
                    draft["deltas"][dk].update(dv)

    chars = source.get("characters", [])
    norm_chars = [_normalize_character_v3(c) for c in chars] if isinstance(chars, list) else []

    return {
        "schemaVersion": SCHEMA_VERSION,
        "ui": ui,
        "characters": norm_chars,
        "poses": list(source.get("poses", [])) if isinstance(source.get("poses"), list) else [],
        "outfits": list(source.get("outfits", [])) if isinstance(source.get("outfits"), list) else [],
        "stylePresets": list(source.get("stylePresets", [])) if isinstance(source.get("stylePresets"), list) else [],
        "settings": settings,
        "modifyDraft": draft,
        "history": list(source.get("history", [])) if isinstance(source.get("history"), list) else [],
    }


class ThreadingHTTPServer(ThreadingMixIn, HTTPServer):
    daemon_threads = True


def ensure_dir(path):
    if not os.path.isdir(path):
        os.makedirs(path)


def write_utf8(path, text):
    if isinstance(text, bytes):
        raw = text
    else:
        raw = text.encode("utf-8")
    with open(path, "wb") as f:
        f.write(raw)


def ensure_storage():
    """Create local data directories and seed starter state if missing."""
    ensure_dir(DATA_DIR)
    ensure_dir(UPLOADS_DIR)
    if not os.path.exists(STATE_FILE):
        starter_state = {
            "characters": [],
            "poses": [],
            "outfits": [],
            "stylePresets": [],
            "settings": {"artDirection": dict(DEFAULT_ART_DIRECTION)},
            "history": [],
        }
        migrated = migrate_state(starter_state)
        dumped = json.dumps(migrated, indent=2, ensure_ascii=False)
        write_utf8(STATE_FILE, dumped)


def read_state():
    """Read current studio state from disk, migrating older schemas if needed."""
    ensure_storage()
    try:
        with io.open(STATE_FILE, "r", encoding="utf-8") as f:
            data = json.loads(f.read())
        if not isinstance(data, dict):
            raise ValueError("Invalid state root")
        migrated = migrate_state(data)
        if data.get("schemaVersion") != SCHEMA_VERSION:
            if (data.get("schemaVersion") or 1) < 3 and not os.path.exists(BACKUP_V2_FILE):
                write_utf8(BACKUP_V2_FILE, json.dumps(data, indent=2, ensure_ascii=False))
            write_utf8(STATE_FILE, json.dumps(migrated, indent=2, ensure_ascii=False))
        return migrated
    except Exception:
        return migrate_state({})


def write_state(payload):
    """Persist sanitized Schema v2 studio state to disk."""
    ensure_storage()
    clean = migrate_state(payload)
    dumped = json.dumps(clean, indent=2, ensure_ascii=False)
    write_utf8(STATE_FILE, dumped)
    return clean


def sanitize_filename(name):
    """Sanitize uploaded filename while keeping extension."""
    stem, ext = os.path.splitext(name)
    ext = ext.lower()
    safe_stem = re.sub(r"[^a-zA-Z0-9_-]+", "_", stem).strip("_") or "asset"
    if ext not in {".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".svg"}:
        ext = ".png"
    return "{0}_{1}{2}".format(uuid.uuid4().hex[:8], safe_stem[:40], ext)


def save_data_url(filename, data_url):
    """Decode base64 data URL and write image file into data/uploads."""
    ensure_storage()
    if "," not in data_url or not data_url.startswith("data:"):
        raise ValueError("Invalid dataUrl format")
    header, b64_data = data_url.split(",", 1)
    raw = base64.b64decode(b64_data.encode("ascii"))
    if len(raw) > MAX_UPLOAD_BYTES:
        raise ValueError("File exceeds 25 MB limit")

    if "." not in filename:
        mime_part = header.split(";")[0].replace("data:", "")
        guessed = mimetypes.guess_extension(mime_part) or ".png"
        filename = "{0}{1}".format(filename, guessed)

    safe_name = sanitize_filename(filename)
    target = os.path.join(UPLOADS_DIR, safe_name)
    with open(target, "wb") as f:
        f.write(raw)
    return "/uploads/{0}".format(safe_name), target


def is_within_dir(child_path, parent_dir):
    parent_real = os.path.realpath(parent_dir)
    child_real = os.path.realpath(child_path)
    return child_real == parent_real or child_real.startswith(parent_real + os.sep)


class StudioHandler(BaseHTTPRequestHandler):
    """HTTP request handler for the local AI Art Studio MVP."""

    server_version = str("AIArtStudioMVP/0.1")

    def log_message(self, format_str, *args):
        sys.stderr.write("[studio] {0} - {1}\n".format(self.address_string(), format_str % args))

    def _send_json(self, status, data, extra_headers=None):
        text = json.dumps(data, ensure_ascii=False)
        body = text.encode("utf-8") if not isinstance(text, bytes) else text
        self.send_response(status)
        self.send_header(str("Content-Type"), str("application/json; charset=utf-8"))
        self.send_header(str("Content-Length"), str(len(body)))
        self.send_header(str("Cache-Control"), str("no-store"))
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(str(k), str(v))
        self.end_headers()
        self.wfile.write(body)

    def _send_file(self, file_path):
        if not os.path.exists(file_path) or not os.path.isfile(file_path):
            self._send_json(404, {"error": "File not found"})
            return
        mime, _ = mimetypes.guess_type(file_path)
        if not mime:
            mime = "application/octet-stream"
        if mime.startswith("text/") or mime == "application/javascript":
            mime = mime + "; charset=utf-8"
        with open(file_path, "rb") as f:
            data = f.read()
        self.send_response(200)
        self.send_header(str("Content-Type"), str(mime))
        self.send_header(str("Content-Length"), str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _read_json_body(self):
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > MAX_UPLOAD_BYTES * 2:
            raise ValueError("Invalid request body size")
        raw = self.rfile.read(length)
        data = json.loads(raw.decode("utf-8"))
        if not isinstance(data, dict):
            raise ValueError("JSON body must be an object")
        return data

    def do_GET(self):
        parsed = urlparse(self.path)
        path = unquote(parsed.path)

        if path in ("/api/state", "/api/studio"):
            self._send_json(200, read_state())
            return

        if path == "/api/pose-catalog":
            try:
                qs = parse_qs(parsed.query)
                force = qs.get("refresh", ["0"])[0] == "1"
                self._send_json(200, build_pose_catalog(force_refresh=force))
            except Exception as exc:
                self._send_json(502, {"error": str(exc), "items": []})
            return

        if path == "/api/outfit-catalog":
            try:
                qs = parse_qs(parsed.query)
                force = qs.get("refresh", ["0"])[0] == "1"
                self._send_json(200, build_outfit_catalog(force_refresh=force))
            except Exception as exc:
                self._send_json(502, {"error": str(exc), "items": []})
            return

        if path == "/api/portrait-catalog":
            try:
                qs = parse_qs(parsed.query)
                force = qs.get("refresh", ["0"])[0] == "1"
                self._send_json(200, build_portrait_catalog(force_refresh=force))
            except Exception as exc:
                self._send_json(502, {"error": str(exc), "items": []})
            return

        if path == "/api/comfyui/models":
            qs = parse_qs(parsed.query)
            base_url = qs.get("baseUrl", [""])[0]
            try:
                self._send_json(200, fetch_comfyui_models(base_url))
            except Exception as exc:
                self._send_json(502, {"ok": False, "error": str(exc), "models": []})
            return

        if path == "/api/comfyui/capabilities":
            qs = parse_qs(parsed.query)
            base_url = qs.get("baseUrl", [""])[0]
            try:
                self._send_json(200, inspect_comfyui_capabilities(base_url))
            except Exception as exc:
                self._send_json(502, {"ok": False, "error": str(exc)})
            return

        if path == "/api/image-proxy":
            qs = parse_qs(parsed.query)
            target = qs.get("url", [""])[0]
            try:
                ctype, data = fetch_remote_image(target)
            except Exception as exc:
                self._send_json(502, {"error": str(exc)})
                return
            self.send_response(200)
            self.send_header(str("Content-Type"), str(ctype))
            self.send_header(str("Content-Length"), str(len(data)))
            self.send_header(str("Cache-Control"), str("max-age=86400"))
            self.end_headers()
            self.wfile.write(data)
            return

        if path == "/api/export":
            state = read_state()
            self._send_json(
                200,
                state,
                extra_headers={
                    "Content-Disposition": 'attachment; filename="ai-art-studio-backup.json"'
                },
            )
            return

        if path == "/api/info":
            self._send_json(
                200,
                {
                    "dataDir": DATA_DIR,
                    "uploadsDir": UPLOADS_DIR,
                    "stateFile": STATE_FILE,
                },
            )
            return

        if path.startswith("/uploads/"):
            rel = path[len("/uploads/"):]
            candidate = os.path.join(UPLOADS_DIR, rel)
            if not is_within_dir(candidate, UPLOADS_DIR):
                self._send_json(403, {"error": "Forbidden"})
                return
            self._send_file(candidate)
            return

        rel_static = "index.html" if path in {"", "/"} else path.lstrip("/")
        candidate = os.path.join(PUBLIC_DIR, rel_static)
        if not is_within_dir(candidate, PUBLIC_DIR):
            self._send_json(403, {"error": "Forbidden"})
            return
        if not os.path.exists(candidate) and "." not in rel_static:
            candidate = os.path.join(PUBLIC_DIR, "index.html")
        self._send_file(candidate)

    def do_POST(self):
        parsed = urlparse(self.path)
        path = unquote(parsed.path)

        if path in ("/api/state", "/api/studio"):
            try:
                body = self._read_json_body()
                saved = write_state(body)
                self._send_json(200, {"ok": True, "state": saved})
            except Exception as exc:
                self._send_json(400, {"error": str(exc)})
            return

        m_anchor = re.match(r"^/api/characters/([^/]+)/anchor$", path)
        if m_anchor:
            try:
                char_id = m_anchor.group(1)
                body = self._read_json_body()
                anchor_type = body.get("anchorType")
                if anchor_type not in ("portrait", "hero"):
                    raise ValueError("anchorType must be 'portrait' or 'hero'")
                image_url = body.get("imageUrl") or ""
                if body.get("dataUrl"):
                    image_url, _ = save_data_url("{0}_{1}.png".format(char_id, anchor_type), body["dataUrl"])
                st = read_state()
                target_char = next((c for c in st["characters"] if c.get("id") == char_id), None)
                if not target_char:
                    raise ValueError("Character not found")
                now_iso = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
                target_char.setdefault("anchors", {"portrait": None, "hero": None})
                target_char["anchors"][anchor_type] = {
                    "imageUrl": image_url,
                    "framing": body.get("framing", ""),
                    "lighting": body.get("lighting", ""),
                    "shot": body.get("shot", ""),
                    "outfitRef": body.get("outfitRef"),
                    "prompt": body.get("prompt", ""),
                    "updatedAt": now_iso,
                }
                if anchor_type == "portrait":
                    target_char["portraitUrl"] = image_url
                else:
                    target_char["heroUrl"] = image_url
                target_char["updatedAt"] = now_iso
                saved = write_state(st)
                self._send_json(200, {"ok": True, "state": saved})
            except Exception as exc:
                self._send_json(400, {"ok": False, "error": str(exc)})
            return

        m_var = re.match(r"^/api/characters/([^/]+)/variants$", path)
        if m_var:
            try:
                char_id = m_var.group(1)
                body = self._read_json_body()
                st = read_state()
                target_char = next((c for c in st["characters"] if c.get("id") == char_id), None)
                if not target_char:
                    raise ValueError("Character not found")
                now_iso = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
                variant = {
                    "id": body.get("id") or ("var_" + str(int(time.time() * 1000))),
                    "label": body.get("label") or "Modified Variant",
                    "imageUrl": body.get("imageUrl") or "",
                    "sourceAnchor": body.get("sourceAnchor") or "hero",
                    "locks": body.get("locks") or {},
                    "deltas": body.get("deltas") or {},
                    "compiledPrompt": body.get("compiledPrompt") or "",
                    "createdAt": now_iso,
                }
                target_char.setdefault("variants", []).insert(0, variant)
                target_char["updatedAt"] = now_iso
                saved = write_state(st)
                self._send_json(200, {"ok": True, "variant": variant, "state": saved})
            except Exception as exc:
                self._send_json(400, {"ok": False, "error": str(exc)})
            return

        if path == "/api/upload":
            try:
                body = self._read_json_body()
                filename = body.get("filename") or "image.png"
                data_url = body.get("dataUrl") or ""
                url, abs_path = save_data_url(filename, data_url)
                self._send_json(200, {"ok": True, "url": url, "path": abs_path})
            except Exception as exc:
                self._send_json(400, {"error": str(exc)})
            return

        if path == "/api/director":
            try:
                body = self._read_json_body()
                self._send_json(200, call_director_llm(body))
            except Exception as exc:
                self._send_json(502, {"error": str(exc)})
            return

        if path == "/api/generate":
            try:
                body = self._read_json_body()
                provider = str(body.get("provider") or "hf_space").strip()
                if provider == "comfyui":
                    result = generate_via_comfyui(body)
                elif provider == "cloudflare":
                    result = generate_via_cloudflare(body)
                else:
                    result = generate_via_hf_space(body)
                self._send_json(200, result)
            except Exception as exc:
                self._send_json(502, {"ok": False, "error": str(exc)})
            return

        if path == "/api/open-folder":
            ensure_storage()
            try:
                if hasattr(os, "startfile"):
                    os.startfile(UPLOADS_DIR)
                self._send_json(200, {"ok": True, "path": UPLOADS_DIR})
            except Exception as exc:
                self._send_json(500, {"error": str(exc)})
            return

        self._send_json(404, {"error": "Unknown endpoint"})

    def do_DELETE(self):
        parsed = urlparse(self.path)
        path = unquote(parsed.path)
        m_del = re.match(r"^/api/characters/([^/]+)/variants/([^/]+)$", path)
        if m_del:
            try:
                char_id, var_id = m_del.group(1), m_del.group(2)
                st = read_state()
                target_char = next((c for c in st["characters"] if c.get("id") == char_id), None)
                if not target_char:
                    raise ValueError("Character not found")
                before = len(target_char.get("variants") or [])
                target_char["variants"] = [v for v in (target_char.get("variants") or []) if v.get("id") != var_id]
                if len(target_char["variants"]) == before:
                    raise ValueError("Variant not found")
                saved = write_state(st)
                self._send_json(200, {"ok": True, "state": saved})
            except Exception as exc:
                self._send_json(404, {"ok": False, "error": str(exc)})
            return
        self._send_json(404, {"error": "Unknown endpoint"})


def start_server():
    """Start local HTTP server on DEFAULT_PORT, falling back to DEFAULT_PORT + 1 if busy."""
    ensure_storage()
    ports = [DEFAULT_PORT, DEFAULT_PORT + 1]
    server = None
    bound_port = None
    for port in ports:
        try:
            server = ThreadingHTTPServer(("127.0.0.1", port), StudioHandler)
            bound_port = port
            break
        except OSError:
            continue

    if server is None or bound_port is None:
        raise RuntimeError("Could not bind to ports {0}".format(ports))

    print("AI Art Studio MVP running at http://127.0.0.1:{0}".format(bound_port))
    print("Local data directory: {0}".format(DATA_DIR))
    sys.stdout.flush()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down AI Art Studio MVP...")
        sys.stdout.flush()
        server.server_close()


if __name__ == "__main__":
    start_server()
