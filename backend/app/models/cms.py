from datetime import datetime
from uuid import UUID

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.dialects.postgresql import UUID as PGUUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, uuid_pk


class SiteSetting(Base):
    __tablename__ = "site_settings"

    key: Mapped[str] = mapped_column(String(128), primary_key=True)
    value: Mapped[str] = mapped_column(Text, nullable=False)
    updated_by: Mapped[UUID | None] = mapped_column(PGUUID(as_uuid=True), ForeignKey("users.id"))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class WebsiteMedia(TimestampMixin, Base):
    __tablename__ = "website_media"

    id: Mapped[UUID] = uuid_pk()
    storage_key: Mapped[str] = mapped_column(Text, unique=True, nullable=False)
    url: Mapped[str | None] = mapped_column(Text)
    mime_type: Mapped[str] = mapped_column(String(128), nullable=False)
    byte_size: Mapped[int] = mapped_column(Integer, nullable=False)
    width: Mapped[int | None] = mapped_column(Integer)
    height: Mapped[int | None] = mapped_column(Integer)
    alt_text: Mapped[str | None] = mapped_column(Text)
    visibility: Mapped[str] = mapped_column(String(16), nullable=False, default="public")
    uploaded_by: Mapped[UUID | None] = mapped_column(PGUUID(as_uuid=True), ForeignKey("users.id"))
    is_demo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class WebsitePage(TimestampMixin, Base):
    __tablename__ = "website_pages"

    id: Mapped[UUID] = uuid_pk()
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    title: Mapped[str] = mapped_column(Text, nullable=False)
    nav_label: Mapped[str | None] = mapped_column(Text)
    template: Mapped[str] = mapped_column(String(32), nullable=False, default="standard")
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="draft", index=True)
    publish_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    seo_title: Mapped[str | None] = mapped_column(Text)
    seo_description: Mapped[str | None] = mapped_column(Text)
    og_image_id: Mapped[UUID | None] = mapped_column(PGUUID(as_uuid=True), ForeignKey("website_media.id"))
    is_placeholder: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    sections: Mapped[list["WebsitePageSection"]] = relationship(back_populates="page", order_by="WebsitePageSection.sort_order")


class WebsitePageSection(Base):
    __tablename__ = "website_page_sections"
    __table_args__ = (UniqueConstraint("page_id", "key", name="uq_page_section_key"),)

    id: Mapped[UUID] = uuid_pk()
    page_id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), ForeignKey("website_pages.id"), nullable=False, index=True)
    key: Mapped[str] = mapped_column(String(64), nullable=False)
    heading: Mapped[str | None] = mapped_column(Text)
    body: Mapped[str | None] = mapped_column(Text)
    media_id: Mapped[UUID | None] = mapped_column(PGUUID(as_uuid=True), ForeignKey("website_media.id"))
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    extra_json: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)

    page: Mapped[WebsitePage] = relationship(back_populates="sections")


class NavigationItem(Base):
    __tablename__ = "navigation_items"

    id: Mapped[UUID] = uuid_pk()
    menu: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    label: Mapped[str] = mapped_column(Text, nullable=False)
    href: Mapped[str] = mapped_column(Text, nullable=False)
    parent_id: Mapped[UUID | None] = mapped_column(PGUUID(as_uuid=True), ForeignKey("navigation_items.id"))
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    is_visible: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)


class Announcement(TimestampMixin, Base):
    __tablename__ = "announcements"

    id: Mapped[UUID] = uuid_pk()
    title: Mapped[str] = mapped_column(Text, nullable=False)
    body: Mapped[str | None] = mapped_column(Text)
    href: Mapped[str | None] = mapped_column(Text)
    placement: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="draft", index=True)
    starts_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    ends_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    is_demo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
