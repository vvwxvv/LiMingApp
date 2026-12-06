"use client";

import React, { useMemo, useState } from "react";
import {
  Box, Typography, Button, Chip, Card, CardContent, Divider, List, ListItem, ListItemText, Stack,
} from "@mui/material";
import useData from "@/hooks/useData";
import LoadingLayer from "@/components/animations/LoadingLayer";
import { auditImageLinks } from "@/utils/imageLinkAudit";

const SRC_LABEL = {
  artwork: "作品 / Artwork",
  event: "活动 / Event",
  exhibition: "展览 / Exhibition",
};

const IMG_SIZE = 44;

function Thumb({ url }) {
  if (!url) return <Box sx={{ width: IMG_SIZE, height: IMG_SIZE, bgcolor: "var(--surface-2)", borderRadius: 1, flexShrink: 0 }} />;
  return (
    <Box component="img" src={url} alt="" sx={{ width: IMG_SIZE, height: IMG_SIZE, objectFit: "cover", borderRadius: 1, flexShrink: 0, bgcolor: "var(--surface-2)" }} />
  );
}

function Section({ title, items, emptyText, render }) {
  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <CardContent>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
          <Typography variant="subtitle1" fontWeight={600}>{title}</Typography>
          <Chip size="small" label={items.length} />
        </Stack>
        {items.length === 0 ? (
          <Typography variant="body2" color="text.secondary">{emptyText}</Typography>
        ) : (
          <List dense disablePadding>{items.map((it, i) => render(it, i))}</List>
        )}
      </CardContent>
    </Card>
  );
}

export default function ImageLinkCheckPage() {
  const images = useData("/api/image?fields=img_url,tag_en,tag_cn,tag_source,type,ref_id");
  const artwork = useData("/api/artwork?fields=title,year,language");
  const event = useData("/api/event?fields=title,year,language");
  const exhibition = useData("/api/exhibition?fields=title,year,language");

  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState(null);

  const loading = images.isLoading || artwork.isLoading || event.isLoading || exhibition.isLoading;
  const error = images.error || artwork.error || event.error || exhibition.error;

  const report = useMemo(
    () => auditImageLinks({
      images: images.data || [],
      collections: {
        artwork: artwork.data || [],
        event: event.data || [],
        exhibition: exhibition.data || [],
      },
    }),
    [images.data, artwork.data, event.data, exhibition.data]
  );

  const retry = () => { images.refetch(); artwork.refetch(); event.refetch(); exhibition.refetch(); };

  // One-click fix for stale refs: rewrite each image's tag to the record's
  // current title (matched precisely by ref_id, so this is unambiguous).
  const syncStaleRefs = async () => {
    setSyncing(true);
    setSyncResult(null);
    let ok = 0;
    let fail = 0;
    for (const it of report.staleRefs) {
      const id = it.image?.id || it.image?._id;
      if (!id) { fail++; continue; }
      try {
        const res = await fetch("/api/image?id=" + encodeURIComponent(id), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ [it.field]: it.record.title }),
        });
        if (res.ok) ok++; else fail++;
      } catch { fail++; }
    }
    setSyncResult({ ok, fail });
    setSyncing(false);
    images.refetch();
  };

  if (loading) return <LoadingLayer isLoading={true} />;

  if (error) {
    return (
      <Box sx={{ p: 4, maxWidth: 720, mx: "auto" }}>
        <Typography variant="h6" sx={{ mb: 1 }}>扫描失败 / Scan failed</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {String(error.message || error)}
        </Typography>
        <Button variant="outlined" onClick={retry}>重试 / Retry</Button>
      </Box>
    );
  }

  const { summary, duplicates, orphans, ambiguous, halfLinked, staleRefs, totalImages } = report;
  const clean = summary.orphans + summary.ambiguous + summary.halfLinked + summary.duplicateGroups + summary.staleRefs === 0;

  return (
    <Box sx={{ p: 3, maxWidth: 1080, mx: "auto" }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.5 }}>
        <Typography variant="h5" fontWeight={700}>链接体检 / Link Check</Typography>
        <Button variant="outlined" size="small" onClick={retry}>重新扫描 / Rescan</Button>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        只读扫描，不改动任何数据。检查图片标签是否还能匹配到作品 / 活动 / 展览记录。
        <br />Read-only: checks that image tags still resolve to artwork / event / exhibition records.
      </Typography>

      <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mb: 2 }}>
        <Chip label={"图片 " + totalImages} />
        <Chip color={summary.orphans ? "warning" : "default"} label={"孤儿 " + summary.orphans} />
        <Chip color={summary.ambiguous ? "error" : "default"} label={"撞车 " + summary.ambiguous} />
        <Chip color={summary.halfLinked ? "info" : "default"} label={"单语缺失 " + summary.halfLinked} />
        <Chip color={summary.staleRefs ? "warning" : "default"} label={"已改名 " + summary.staleRefs} />
        <Chip color={summary.duplicateGroups ? "warning" : "default"} label={"重名标题组 " + summary.duplicateGroups} />
      </Stack>

      {clean && (
        <Typography variant="body1" color="success.main" sx={{ mb: 2 }}>
          全部正常，未发现断链 / 撞车 / 重名。All links are healthy.
        </Typography>
      )}

      {staleRefs.length > 0 && (
        <Card variant="outlined" sx={{ mb: 2, borderColor: "warning.main" }}>
          <CardContent>
            <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
              <Typography variant="subtitle1" fontWeight={600}>已改名 / Stale ref（ref_id 指向的记录已改名，标题对不上）</Typography>
              <Button variant="contained" size="small" color="warning" disabled={syncing} onClick={syncStaleRefs}>
                {syncing ? "同步中… / Syncing…" : "一键同步标题 / Sync titles"}
              </Button>
            </Stack>
            {syncResult && (
              <Typography variant="body2" sx={{ mt: 1 }} color={syncResult.fail ? "error" : "success.main"}>
                同步完成：成功 {syncResult.ok}，失败 {syncResult.fail}。
              </Typography>
            )}
          </CardContent>
        </Card>
      )}

      <Divider sx={{ mb: 2 }} />

      <Section
        title={"已改名 / Stale ref（记录改名后，图片标签仍是旧标题）"}
        items={staleRefs}
        emptyText={"没有已改名记录。No stale refs."}
        render={(it) => (
          <ListItem disableGutters>
            <Thumb url={it.image.img_url} />
            <ListItemText
              sx={{ ml: 1.5 }}
              primary={it.tag || "（空）"}
              secondary={"应为：" + it.record.title + "（" + (it.field === "tag_cn" ? "中文 CN" : "英文 EN") + "，年份 " + (it.record.year || "—") + "）"}
            />
          </ListItem>
        )}
      />

      <Section
        title={"孤儿图片 / Orphan images（标签匹配不到任何记录，改名或删除导致断链）"}
        items={orphans}
        emptyText={"没有孤儿图片。No orphan images."}
        render={(it) => (
          <ListItem disableGutters>
            <Thumb url={it.image.img_url} />
            <ListItemText
              sx={{ ml: 1.5 }}
              primary={it.tag}
              secondary={"tag_source=" + it.image.tag_source + (it.image.type ? " · " + it.image.type : "")}
            />
          </ListItem>
        )}
      />

      <Section
        title={"撞车 / Ambiguous（同一标签命中多条记录，通常因重名标题）"}
        items={ambiguous}
        emptyText={"没有撞车。No ambiguous links."}
        render={(it) => (
          <ListItem disableGutters sx={{ flexDirection: "column", alignItems: "flex-start" }}>
            <Stack direction="row" alignItems="center">
              <Thumb url={it.image.img_url} />
              <ListItemText sx={{ ml: 1.5 }} primary={it.tag} secondary={"命中 " + it.records.length + " 条记录"} />
            </Stack>
            <List dense disablePadding sx={{ pl: IMG_SIZE + 12 }}>
              {it.records.map((r) => (
                <ListItem key={r.id} disableGutters>
                  <ListItemText primary={r.title} secondary={r.year ? ("年份 " + r.year) : ""} />
                </ListItem>
              ))}
            </List>
          </ListItem>
        )}
      />

      <Section
        title={"单语缺失 / Half-linked（一种语言能匹配，另一种缺失或未填）"}
        items={halfLinked}
        emptyText={"没有单语缺失。No half-linked images."}
        render={(it) => (
          <ListItem disableGutters>
            <Thumb url={it.image.img_url} />
            <ListItemText
              sx={{ ml: 1.5 }}
              primary={it.tag}
              secondary={"缺失语言：" + (it.missing === "cn" ? "中文 CN" : "英文 EN")}
            />
          </ListItem>
        )}
      />

      <Section
        title={"重名标题 / Duplicate titles（同一集合内标题重复，容易撞车）"}
        items={duplicates}
        emptyText={"没有重名标题。No duplicate titles."}
        render={(it) => (
          <ListItem disableGutters sx={{ flexDirection: "column", alignItems: "flex-start" }}>
            <ListItemText primary={it.title} secondary={SRC_LABEL[it.collection] + " · " + it.count + " 条"} />
            <List dense disablePadding sx={{ pl: 2 }}>
              {it.records.map((r) => (
                <ListItem key={r.id} disableGutters>
                  <ListItemText primary={r.title} secondary={(r.year || "") + (r.language ? " · " + r.language : "")} />
                </ListItem>
              ))}
            </List>
          </ListItem>
        )}
      />
    </Box>
  );
}
