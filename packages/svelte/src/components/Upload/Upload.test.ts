import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Upload from "./Upload.svelte";

/** jsdom 无 DataTransfer，用真数组伪装 FileList（组件内 Array.from 兼容） */
function fileListFrom(files: File[]): FileList {
  return Object.assign(files, {
    item: (index: number) => files[index] ?? null,
  }) as unknown as FileList;
}

function pickFiles(input: HTMLInputElement, files: File[]) {
  Object.defineProperty(input, "files", {
    value: fileListFrom(files),
    configurable: true,
  });
  fireEvent.change(input);
}

function makeFile(name: string) {
  return new File(["x"], name, { type: "image/png" });
}

describe("Upload", () => {
  it("选择文件 → onPick 回触并进入清单（上传中）", async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    const { container } = render(Upload, { props: { onPick } });
    const input = container.querySelector("input[type='file']") as HTMLInputElement;
    await user.click(screen.getByRole("button", { name: "选择文件" }));
    pickFiles(input, [makeFile("画稿.png")]);
    expect(onPick).toHaveBeenCalledTimes(1);
    expect(onPick.mock.calls[0]![0][0].name).toBe("画稿.png");
    const items = document.querySelectorAll("li");
    expect(items.length).toBe(1);
    expect(items[0]).toHaveTextContent("画稿.png");
    expect(items[0]).toHaveTextContent("上传中");
  });

  it("默认单选替换清单", () => {
    const { container } = render(Upload, { props: {} });
    const input = container.querySelector("input[type='file']") as HTMLInputElement;
    pickFiles(input, [makeFile("a.png")]);
    pickFiles(input, [makeFile("b.png")]);
    const names = [...document.querySelectorAll("li")].map((li) => li.textContent ?? "");
    expect(names.length).toBe(1);
    expect(names[0]).toContain("b.png");
  });

  it("multiple 时追加清单", () => {
    const { container } = render(Upload, { props: { multiple: true } });
    const input = container.querySelector("input[type='file']") as HTMLInputElement;
    pickFiles(input, [makeFile("a.png")]);
    pickFiles(input, [makeFile("b.png")]);
    const names = [...document.querySelectorAll("li")].map((li) => li.textContent ?? "");
    expect(names.length).toBe(2);
    expect(names[0]).toContain("a.png");
    expect(names[1]).toContain("b.png");
  });

  it("受控清单：内部不存值、变更经 onFileListChange 回触；成功/失败态与重试", async () => {
    const user = userEvent.setup();
    const onFileListChange = vi.fn();
    const onRetry = vi.fn();
    const { rerender } = render(Upload, {
      props: { fileList: [], onFileListChange, onRetry },
    });
    const input = document.querySelector("input[type='file']") as HTMLInputElement;
    pickFiles(input, [makeFile("受控.png")]);
    // 内部不存值：清单仍为受控的空；新清单经回触给出
    expect(document.querySelectorAll("li").length).toBe(0);
    expect(onFileListChange).toHaveBeenCalledTimes(1);
    const next = onFileListChange.mock.calls[0]![0];
    expect(next.length).toBe(1);
    expect(next[0]).toMatchObject({ name: "受控.png", status: "uploading" });
    // 上层接管清单：成功 + 失败
    rerender({
      fileList: [
        { key: "k1", name: "完成.png", status: "success" },
        { key: "k2", name: "失败.png", status: "error", reason: "体积超限" },
      ],
    });
    const items = document.querySelectorAll("li");
    expect(items[0]).toHaveTextContent("已上传");
    expect(items[1]).toHaveTextContent("体积超限");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledWith({ key: "k2", name: "失败.png", status: "error", reason: "体积超限" });
  });

  it("拖拽区 drop → onPick 回触", () => {
    const onPick = vi.fn();
    render(Upload, { props: { onPick, multiple: true } });
    const dropZone = screen.getByTestId("upload-drop");
    const file = makeFile("拖入.png");
    fireEvent.drop(dropZone, { dataTransfer: { files: [file] } });
    expect(onPick).toHaveBeenCalledWith([file]);
    expect(document.body).toHaveTextContent("拖入.png");
  });
});

describe("Upload disabled", () => {
  it("disabled：按钮禁用、拖拽区不接受拖入、重试不可点、不触发任何回调", () => {
    const onPick = vi.fn();
    const onRetry = vi.fn();
    const fileList = [{ key: "1", name: "残卷.jpg", status: "error" as const, reason: "超限" }];
    render(Upload, { props: { disabled: true, fileList, onPick, onRetry } });
    // 选择文件按钮禁用
    const input = document.querySelector<HTMLInputElement>(".ax-upload__input")!;
    expect(input).toBeDisabled();
    // 拖拽区不接受拖入
    const drop = document.querySelector(".ax-upload__drop")!;
    const dropEvent = new Event("drop", { bubbles: true, cancelable: true });
    Object.defineProperty(dropEvent, "dataTransfer", { value: { files: fileListFrom([new File(["x"], "新作.pdf")]) } });
    fireEvent(drop, dropEvent);
    expect(onPick).not.toHaveBeenCalled();
    expect(screen.queryByText("新作.pdf")).toBeNull();
    // 重试不可点
    const retry = screen.getByRole("button", { name: "重试" });
    expect(retry).toBeDisabled();
    expect(onRetry).not.toHaveBeenCalled();
  });
});
