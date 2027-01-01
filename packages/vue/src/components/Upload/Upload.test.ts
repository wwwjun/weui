import { render, screen, fireEvent } from "@testing-library/vue";
import { createEvent } from "@testing-library/dom";
import { nextTick } from "vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Upload from "./Upload.vue";
import type { UploadFileItem } from "./Upload.vue";

function makeFiles(names: string[]): File[] {
  return names.map((name) => new File(["content"], name, { type: "text/plain" }));
}

describe("Upload", () => {
  it("拖拽区渲染按钮 + 提示；选择文件后清单出现上传中项", async () => {
    const onPick = vi.fn();
    render(Upload, { props: { hint: "或拖入文件", onPick } });
    expect(screen.getByText("或拖入文件")).toBeInTheDocument();
    expect(screen.queryByText("题跋.txt")).toBeNull();

    const input = document.querySelector<HTMLInputElement>(".ax-upload__input")!;
    expect(input).toHaveAttribute("type", "file");
    const files = makeFiles(["题跋.txt"]);
    // 直接通过 input change 派发文件
    fireEvent.change(input, { target: { files } });
    expect(onPick).toHaveBeenCalledWith(files);
    await nextTick();
    expect(screen.getByText("题跋.txt")).toBeInTheDocument();
    expect(screen.getByText("上传中…")).toBeInTheDocument();
  });

  it("受控清单：成功/失败状态与重试", async () => {
    const onRetry = vi.fn();
    const list: UploadFileItem[] = [
      { key: "1", name: "山水.jpg", status: "success" },
      { key: "2", name: "花鸟.png", status: "error", reason: "超过大小限制" },
    ];
    const Host = {
      components: { Upload },
      data: () => ({ fileList: list }),
      template: `<Upload v-model:fileList="fileList" @retry="(item) => $emit('retry', item)" />`,
    } as any;
    render(Host, { attrs: { onRetry } });
    expect(screen.getByText("已上传")).toBeInTheDocument();
    expect(screen.getByText("超过大小限制")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledWith(list[1]);
  });

  it("拖入文件触发 pick", async () => {
    const onPick = vi.fn();
    render(Upload, { props: { onPick } });
    const drop = screen.getByTestId("upload-drop");
    const files = makeFiles(["册页.pdf"]);
    const dropEvent = createEvent.drop(drop);
    Object.defineProperty(dropEvent, "dataTransfer", { value: { files } });
    fireEvent(drop, dropEvent);
    expect(onPick).toHaveBeenCalledWith(files);
    await nextTick();
    expect(screen.getByText("册页.pdf")).toBeInTheDocument();
  });

  it("multiple=false 时新选择替换清单", async () => {
    render(Upload, { props: { defaultFileList: [{ key: "0", name: "旧文件.txt", status: "success" }] } });
    expect(screen.getByText("旧文件.txt")).toBeInTheDocument();
    const input = document.querySelector<HTMLInputElement>(".ax-upload__input")!;
    fireEvent.change(input, { target: { files: makeFiles(["新文件.txt"]) } });
    await nextTick();
    expect(screen.queryByText("旧文件.txt")).toBeNull();
    expect(screen.getByText("新文件.txt")).toBeInTheDocument();
  });
});

describe("Upload disabled", () => {
  it("disabled：按钮禁用、拖拽区不接受拖入、重试不可点、不触发任何回调", async () => {
    const onPick = vi.fn();
    const onRetry = vi.fn();
    const fileList: UploadFileItem[] = [{ key: "1", name: "残卷.jpg", status: "error", reason: "超限" }];
    render(Upload, { props: { disabled: true, fileList, onPick, onRetry } });
    // 选择文件按钮禁用
    const input = document.querySelector<HTMLInputElement>(".ax-upload__input")!;
    expect(input).toBeDisabled();
    // 拖拽区不接受拖入
    const drop = document.querySelector("[data-testid='upload-drop']") ?? document.querySelector(".ax-upload__drop")!;
    const dropEvent = createEvent.drop(drop);
    Object.defineProperty(dropEvent, "dataTransfer", { value: { files: makeFiles(["新作.pdf"]) } });
    await fireEvent(drop, dropEvent);
    expect(onPick).not.toHaveBeenCalled();
    expect(screen.queryByText("新作.pdf")).toBeNull();
    // 重试不可点
    const retry = screen.getByRole("button", { name: "重试" });
    expect(retry).toBeDisabled();
    expect(onRetry).not.toHaveBeenCalled();
  });
});
